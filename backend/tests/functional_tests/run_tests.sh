#!/bin/bash

# Script to run Selenium functional tests

echo "=========================================="
echo "Running Selenium Functional Tests"
echo "=========================================="
echo ""

# Check if frontend is running
echo "Checking if frontend is running..."
if curl -s http://localhost:3000 > /dev/null 2>&1; then
    echo "✅ Frontend is running on http://localhost:3000"
else
    echo "❌ Frontend is not running. Please start it with: cd ../../frontend && npm run dev"
    exit 1
fi

# Check if backend is running
echo "Checking if backend is running..."
if curl -s http://localhost:2000/health > /dev/null 2>&1; then
    echo "✅ Backend is running on http://localhost:2000"
else
    echo "❌ Backend is not running. Please start it with: cd ../../backend && npm run dev"
    exit 1
fi

echo ""
echo "Setting up virtual environment..."
if [ ! -d "venv" ]; then
    python3 -m venv venv
fi

echo "Activating virtual environment and installing dependencies..."
source venv/bin/activate
pip install -q -r requirements.txt

echo ""
echo "Running tests..."
echo ""

# Run pytest with both HTML and JSON reports
pytest -v \
    --html=functional-test-report.html \
    --self-contained-html \
    --json-report \
    --json-report-file=functional-test-results.json

# Deactivate virtual environment
deactivate

echo ""
echo "=========================================="
echo "Tests completed!"
echo "=========================================="
echo "View the HTML report: functional-test-report.html"
echo "View the JSON results: functional-test-results.json"

