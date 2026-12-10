# code-forge

A simple remote Git hosting server built in Go to learn how platforms like GitHub work under the hood.

## Features

- Create repositories
- Clone and push over HTTP (served by `git http-backend`)
- Browse branches, files and commit history in a web UI

This is a learning project, so there are no pull requests, issues, merges or collaboration features.

## Requirements

- Go
- Node.js or bun
- Git

## Getting started

Build the frontend, embed it, and start the server:

```sh
make run
```

