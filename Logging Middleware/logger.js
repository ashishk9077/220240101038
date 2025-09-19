const LOG_API_URL = 'http://20.244.56.144/evaluation-service/logs';
const authToken = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJNYXBDbGFpbXMiOnsiYXVkIjoiaHR0cDovLzIwLjI0NC41Ni4xNDQvZXZhbHVhdGlvbi1zZXJ2aWNlIiwiZW1haWwiOiJhc2hpc2hrdW1hci5jc2UyMDIyQHJpdHJvb3JrZWUuY29tIiwiZXhwIjoxNzU4MjY3MTAxLCJpYXQiOjE3NTgyNjYyMDEsImlzcyI6IkFmZm9yZCBNZWRpY2FsIFRlY2hub2xvZ2llcyBQcml2YXRlIExpbWl0ZWQiLCJqdGkiOiJhMDVlYWQxZS04MmM5LTQwMGYtOTlhNy1hZDBmZDRkMDFmMmUiLCJsb2NhbGUiOiJlbi1JTiIsIm5hbWUiOiJhc2hpc2gga3VtYXIiLCJzdWIiOiJkNWYxZjM1Yi1mNzVlLTQ1YmQtYWE4Zi0yMmZmMjExNzhkOWUifSwiZW1haWwiOiJhc2hpc2hrdW1hci5jc2UyMDIyQHJpdHJvb3JrZWUuY29tIiwibmFtZSI6ImFzaGlzaCBrdW1hciIsInJvbGxObyI6IjIyMDI0MDEwMTAzOCIsImFjY2Vzc0NvZGUiOiJLdkpBSFgiLCJjbGllbnRJRCI6ImQ1ZjFmMzViLWY3NWUtNDViZC1hYThmLTIyZmYyMTE3OGQ5ZSIsImNsaWVudFNlY3JldCI6IkdESHhDRWVFSlVBSG5ESnIifQ.dAlQI_zurwAZJ6FWceCpNCwbHQ6vxBnXugU3p88W2PA";

const VALID_LEVELS = new Set(["debug", "info", "warn", "error", "fatal"]);
const VALID_STACKS = new Set(["backend", "frontend"]);
const VALID_PACKAGES = new Set([
  "cache", "controller", "cron_job", "db", "domain", "handler", 
  "repository", "route", "service", "api", "component", "hook", 
  "page", "state", "style", "auth", "config", "middleware", "utils"
]);

export async function log(stack, level, pkg, message) {
  if (!VALID_STACKS.has(stack)) {
    console.error(`Invalid stack: "${stack}"`);
    return;
  }
  if (!VALID_LEVELS.has(level)) {
    console.error(`Invalid level: "${level}"`);
    return;
  }
  if (!VALID_PACKAGES.has(pkg)) {
    console.error(`Invalid package: "${pkg}"`);
    return;
  }

  try {
    const requestBody = {
      stack,
      level,
      package: pkg,
      message,
    };

    const response = await fetch(LOG_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`,
      },
      body: JSON.stringify(requestBody),
    });

    if (response.ok) {
      const responseData = await response.json();
      console.log('Log created successfully:', responseData.logID);
      return responseData;
    } else {
      console.error('Failed to create log. Status:', response.status, await response.text());
    }
  } catch (error) {
    console.error('An error occurred while sending the log:', error);
  }
}