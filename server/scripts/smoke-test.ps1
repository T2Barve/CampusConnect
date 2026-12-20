param(
  [string]$BaseUrl = "http://localhost:5000/api",
  [string]$AdminEmail = $env:SMOKE_ADMIN_EMAIL,
  [string]$AdminPassword = $env:SMOKE_ADMIN_PASSWORD
)

$ErrorActionPreference = "Stop"

if ([string]::IsNullOrWhiteSpace($AdminEmail) -or [string]::IsNullOrWhiteSpace($AdminPassword)) {
  throw "Set SMOKE_ADMIN_EMAIL and SMOKE_ADMIN_PASSWORD or pass -AdminEmail and -AdminPassword."
}

function Invoke-Api {
  param(
    [string]$Method,
    [string]$Path,
    [string]$Token,
    [object]$Body
  )

  $request = @{
    Uri = "$($BaseUrl.TrimEnd('/'))$Path"
    Method = $Method
    ErrorAction = "Stop"
  }
  if (-not [string]::IsNullOrWhiteSpace($Token)) {
    $request.Headers = @{ Authorization = "Bearer $Token" }
  }
  if ($null -ne $Body) {
    $request.ContentType = "application/json"
    $request.Body = ConvertTo-Json -InputObject $Body -Depth 8
  }
  Invoke-RestMethod @request
}

function Assert-Status {
  param(
    [string]$Method,
    [string]$Path,
    [string]$Token,
    [object]$Body,
    [int]$ExpectedStatus
  )

  $actualStatus = $null
  $responseBody = $null
  try {
    $responseBody = Invoke-Api -Method $Method -Path $Path -Token $Token -Body $Body
    $actualStatus = if ($Method -eq "POST") { 201 } else { 200 }
  } catch {
    $exceptionResponse = $_.Exception.Response
    if ($null -ne $exceptionResponse -and $null -ne $exceptionResponse.StatusCode) {
      $actualStatus = [int]$exceptionResponse.StatusCode
    }
    if ($actualStatus -ne $ExpectedStatus) {
      throw "Expected HTTP $ExpectedStatus from $Method $Path, got $actualStatus. $($_.Exception.Message)"
    }
  }

  if ($actualStatus -ne $ExpectedStatus) {
    throw "Expected HTTP $ExpectedStatus from $Method $Path, got $actualStatus."
  }
  Write-Host "PASS $Method $Path -> $actualStatus"
  $responseBody
}

$health = Assert-Status -Method "GET" -Path "/health" -ExpectedStatus 200
if ($health.database -ne 1) {
  throw "MongoDB is not connected (readyState=$($health.database)); start the API with a working MONGODB_URI."
}

$adminResponse = Assert-Status -Method "POST" -Path "/auth/login" -Body @{
  email = $AdminEmail
  password = $AdminPassword
} -ExpectedStatus 200
$adminToken = $adminResponse.token
if ([string]::IsNullOrWhiteSpace($adminToken) -or $adminResponse.user.role -ne "admin") {
  throw "The supplied credentials did not authenticate an admin account."
}

$suffix = [Guid]::NewGuid().ToString("N").Substring(0, 12)
$studentPassword = "CampusConnect!$suffix"
$studentOne = Assert-Status -Method "POST" -Path "/auth/register" -Body @{
  name = "Smoke Student One"
  email = "smoke-one-$suffix@example.edu"
  password = $studentPassword
  role = "admin"
} -ExpectedStatus 201
$studentTwo = Assert-Status -Method "POST" -Path "/auth/register" -Body @{
  name = "Smoke Student Two"
  email = "smoke-two-$suffix@example.edu"
  password = $studentPassword
} -ExpectedStatus 201

if ($studentOne.user.role -ne "student" -or $studentTwo.user.role -ne "student") {
  throw "Public registration must always create student accounts."
}
$studentToken = $studentOne.token
$secondStudentToken = $studentTwo.token

Assert-Status -Method "POST" -Path "/events" -Token $studentToken -Body @{
  title = "Unauthorized smoke event"
  description = "This should be rejected."
  date = (Get-Date).AddDays(5).ToString("o")
  venue = "Campus"
  capacity = 1
} -ExpectedStatus 403 | Out-Null

$event = Assert-Status -Method "POST" -Path "/events" -Token $adminToken -Body @{
  title = "Smoke Event $suffix"
  description = "Temporary event created by the API smoke test."
  date = (Get-Date).AddDays(5).ToString("o")
  venue = "Smoke Test Hall"
  capacity = 1
} -ExpectedStatus 201
$eventId = $event.data._id

Assert-Status -Method "GET" -Path "/events/$eventId" -ExpectedStatus 200 | Out-Null
Assert-Status -Method "POST" -Path "/registrations" -Token $studentToken -Body @{ event = $eventId } -ExpectedStatus 201 | Out-Null
Assert-Status -Method "POST" -Path "/registrations" -Token $studentToken -Body @{ event = $eventId } -ExpectedStatus 409 | Out-Null
Assert-Status -Method "POST" -Path "/registrations" -Token $secondStudentToken -Body @{ event = $eventId } -ExpectedStatus 409 | Out-Null
$myRegistrations = Assert-Status -Method "GET" -Path "/registrations/my" -Token $studentToken -ExpectedStatus 200
if ($myRegistrations.data.Count -lt 1) { throw "The student's registration was not persisted." }
$registrationId = $myRegistrations.data[0]._id
Assert-Status -Method "GET" -Path "/registrations/event/$eventId" -Token $adminToken -ExpectedStatus 200 | Out-Null
Assert-Status -Method "GET" -Path "/registrations/students" -Token $adminToken -ExpectedStatus 200 | Out-Null
Assert-Status -Method "PATCH" -Path "/registrations/$registrationId/cancel" -Token $studentToken -ExpectedStatus 200 | Out-Null
Assert-Status -Method "POST" -Path "/registrations" -Token $secondStudentToken -Body @{ event = $eventId } -ExpectedStatus 201 | Out-Null
Assert-Status -Method "PUT" -Path "/events/$eventId" -Token $adminToken -Body @{ title = "Updated Smoke Event $suffix" } -ExpectedStatus 200 | Out-Null
Assert-Status -Method "DELETE" -Path "/events/$eventId" -Token $adminToken -ExpectedStatus 200 | Out-Null

$notice = Assert-Status -Method "POST" -Path "/notices" -Token $adminToken -Body @{
  title = "Smoke Notice $suffix"
  content = "Temporary notice created by the API smoke test."
  category = "Testing"
} -ExpectedStatus 201
$noticeId = $notice.data._id
Assert-Status -Method "PUT" -Path "/notices/$noticeId" -Token $adminToken -Body @{ title = "Updated Smoke Notice $suffix" } -ExpectedStatus 200 | Out-Null
Assert-Status -Method "DELETE" -Path "/notices/$noticeId" -Token $adminToken -ExpectedStatus 200 | Out-Null

$activity = Assert-Status -Method "POST" -Path "/activities" -Token $adminToken -Body @{
  title = "Smoke Activity $suffix"
  description = "Temporary activity created by the API smoke test."
  coordinator = "Smoke Test"
  schedule = "One-time test"
} -ExpectedStatus 201
$activityId = $activity.data._id
Assert-Status -Method "PUT" -Path "/activities/$activityId" -Token $adminToken -Body @{ schedule = "Updated test" } -ExpectedStatus 200 | Out-Null
Assert-Status -Method "DELETE" -Path "/activities/$activityId" -Token $adminToken -ExpectedStatus 200 | Out-Null
Assert-Status -Method "GET" -Path "/auth/me" -Token $studentToken -ExpectedStatus 200 | Out-Null

Write-Host "All CampusConnect API smoke checks passed. Two uniquely named test student accounts remain in MongoDB."
