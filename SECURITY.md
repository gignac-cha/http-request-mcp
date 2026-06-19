# Security Policy

## Overview

This MCP server makes HTTP requests on behalf of the caller using multiple runtimes. It spawns subprocesses (Python, Go, Rust, .NET, curl) that execute HTTP requests.

## Security Considerations

- **Subprocess execution**: The server spawns child processes with user-provided URLs, headers, and bodies. All subprocess arguments are passed as arrays (not shell strings) to prevent command injection.
- **No URL filtering**: The server does not restrict which URLs can be requested. It is the caller's responsibility to ensure appropriate access controls.
- **Timeout enforcement**: All runtimes enforce a 30-second timeout to prevent resource exhaustion.
- **No credential storage**: The server does not store or cache any credentials, cookies, or authentication tokens.

## Reporting a Vulnerability

If you discover a security vulnerability, please report it responsibly:

1. **Do not** open a public GitHub issue
2. Email: (add your security contact email)
3. Include a description of the vulnerability and steps to reproduce

We will acknowledge receipt within 48 hours and provide a timeline for a fix.
