#!/bin/bash
source "$HOME/.nvm/nvm.sh"
nvm use 24
exec npx vite --port "${PORT:-5173}"
