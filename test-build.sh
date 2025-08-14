#!/bin/bash
# Simple test to check if the components import correctly
echo "Testing component imports..."
cd /workspaces/spark-template

# Check if TypeScript compiles without errors
npx tsc --noEmit --skipLibCheck 2>&1 | head -10