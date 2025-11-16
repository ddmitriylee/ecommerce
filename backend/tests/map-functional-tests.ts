/**
 * Maps API test results to functional test cases
 * This helps fill in the functional test case table in TESTING.md
 */

import * as fs from 'fs';
import * as path from 'path';

interface ApiTestResult {
  endpoint: string;
  method: string;
  scenario: string;
  expectedStatus: number;
  actualStatus: number;
  responseTime: number;
  passed: boolean;
  error?: string;
}

// Mapping of functional test cases to API test scenarios
const testCaseMapping: Record<string, string[]> = {
  // Authentication tests
  'TC-1.1': ['Valid registration'],
  'TC-1.2': ['Duplicate email'],
  'TC-1.3': ['Missing fields'],
  'TC-1.4': ['Missing fields'],
  'TC-1.5': ['Missing fields'],
  'TC-2.1': ['Valid credentials'],
  'TC-2.2': ['Invalid credentials'],
  'TC-2.3': ['Invalid credentials'],
  'TC-2.4': ['Missing fields'],
  'TC-2.5': ['Missing fields'],
  'TC-3.1': ['Get current user'],
  'TC-3.2': ['Unauthorized access'],
  'TC-3.3': ['Unauthorized access'],
  
  // Product tests
  'TC-5.1': ['Get all products'],
  'TC-5.2': ['Pagination'],
  'TC-5.3': ['Category filter'],
  'TC-6.1': ['Valid product ID'],
  'TC-6.3': ['Non-existent product ID'],
  
  // Search tests
  'TC-7.1': ['Valid search query'],
  'TC-7.4': ['Empty query'],
  'TC-7.5': ['Missing query'],
  
  // Interaction tests
  'TC-8.1': ['Create view interaction'],
  'TC-8.2': ['Create like interaction'],
  'TC-8.3': ['Create purchase interaction'],
  'TC-8.4': ['Create rating interaction'],
  'TC-8.5': ['Invalid interaction type'],
  'TC-8.6': ['Missing fields'],
  'TC-8.7': ['Missing fields'],
  'TC-8.8': ['Invalid product ID'],
  'TC-8.11': ['Unauthorized access'],
  'TC-9.1': ['Get user interactions'],
  'TC-9.2': ['Filter interactions by type'],
  'TC-9.5': ['Unauthorized access'],
  
  // Recommendation tests
  'TC-10.1': ['Get recommendations'],
  'TC-10.3': ['Get recommendations with limit'],
  'TC-10.5': ['Unauthorized access'],
  
  // Profile tests
  'TC-4.1': ['Update profile'],
  'TC-4.4': ['Unauthorized access'],
};

function loadApiTestResults(): ApiTestResult[] {
  const resultsPath = path.join(__dirname, 'api-test-results.json');
  if (!fs.existsSync(resultsPath)) {
    console.error('API test results not found. Please run API tests first.');
    process.exit(1);
  }
  
  const content = fs.readFileSync(resultsPath, 'utf-8');
  return JSON.parse(content);
}

function findMatchingTest(scenario: string, results: ApiTestResult[]): ApiTestResult | null {
  const lowerScenario = scenario.toLowerCase();
  
  for (const result of results) {
    const lowerResultScenario = result.scenario.toLowerCase();
    
    // Exact match
    if (lowerResultScenario === lowerScenario) {
      return result;
    }
    
    // Partial match
    if (lowerResultScenario.includes(lowerScenario) || lowerScenario.includes(lowerResultScenario)) {
      return result;
    }
  }
  
  return null;
}

function generateFunctionalTestReport() {
  const apiResults = loadApiTestResults();
  const report: Array<{ testCase: string; status: string; notes: string }> = [];
  
  console.log('Mapping API test results to functional test cases...\n');
  console.log('='.repeat(60));
  
  for (const [testCase, scenarios] of Object.entries(testCaseMapping)) {
    let allPassed = true;
    let notes: string[] = [];
    
    for (const scenario of scenarios) {
      const matchingTest = findMatchingTest(scenario, apiResults);
      
      if (matchingTest) {
        if (!matchingTest.passed) {
          allPassed = false;
        }
        notes.push(`${scenario}: ${matchingTest.passed ? 'PASS' : 'FAIL'} (${matchingTest.responseTime}ms)`);
      } else {
        notes.push(`${scenario}: NOT FOUND in API tests`);
      }
    }
    
    const status = allPassed ? '✅ Pass' : '❌ Fail';
    report.push({
      testCase,
      status,
      notes: notes.join('; ')
    });
    
    console.log(`${testCase}: ${status}`);
  }
  
  // Save report
  const reportPath = path.join(__dirname, 'functional-test-mapping.json');
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
  
  console.log('\n' + '='.repeat(60));
  console.log(`\nReport saved to: ${reportPath}`);
  console.log(`\nTotal test cases mapped: ${report.length}`);
  console.log(`Passed: ${report.filter(r => r.status.includes('Pass')).length}`);
  console.log(`Failed: ${report.filter(r => r.status.includes('Fail')).length}`);
  
  // Generate markdown table
  generateMarkdownTable(report);
}

function generateMarkdownTable(report: Array<{ testCase: string; status: string; notes: string }>) {
  let markdown = '# Functional Test Case Results (Mapped from API Tests)\n\n';
  markdown += '| Test Case | Status | Notes |\n';
  markdown += '|-----------|--------|-------|\n';
  
  for (const item of report) {
    markdown += `| ${item.testCase} | ${item.status} | ${item.notes} |\n`;
  }
  
  const markdownPath = path.join(__dirname, 'functional-test-results.md');
  fs.writeFileSync(markdownPath, markdown);
  console.log(`\nMarkdown table saved to: ${markdownPath}`);
}

// Run
generateFunctionalTestReport();

