import os
import sys
import ast
import subprocess
import json
from typing import Dict, List, Tuple
from datetime import datetime

class CodeAnalyzer:
    def __init__(self, file_path: str):
        self.file_path = file_path
        with open(file_path, 'r') as f:
            self.content = f.read()
        self.tree = ast.parse(self.content)
        self.issues = []
        self.metadata = {
            'file_name': os.path.basename(file_path),
            'file_size': os.path.getsize(file_path),
            'analysis_date': datetime.now().isoformat(),
            'total_lines': len(self.content.split('\n'))
        }
    
    def check_line_length(self):
        for i, line in enumerate(self.content.split('\n'), 1):
            if len(line) > 120:
                self.issues.append({
                    'type': 'Line Length',
                    'line': i,
                    'message': f"Exceeds 120 characters ({len(line)})",
                    'severity': 'warning'
                })
    
    def check_function_length(self):
        for node in ast.walk(self.tree):
            if isinstance(node, ast.FunctionDef):
                lines = node.end_lineno - node.lineno if node.end_lineno else 1
                if lines > 50:
                    self.issues.append({
                        'type': 'Function Length',
                        'line': node.lineno,
                        'message': f"Function '{node.name}' is too long ({lines} lines)",
                        'severity': 'major'
                    })
    
    def check_cyclomatic_complexity(self):
        """Simple cyclomatic complexity check"""
        for node in ast.walk(self.tree):
            if isinstance(node, ast.FunctionDef):
                complexity = 1
                for child in ast.walk(node):
                    if isinstance(child, (ast.If, ast.While, ast.For, ast.And, ast.Or)):
                        complexity += 1
                if complexity > 10:
                    self.issues.append({
                        'type': 'Cyclomatic Complexity',
                        'line': node.lineno,
                        'message': f"Function '{node.name}' has high complexity ({complexity})",
                        'severity': 'major'
                    })
    
    def check_duplicate_code(self):
        """Simple duplicate code detection"""
        lines = self.content.split('\n')
        seen = {}
        for i, line in enumerate(lines, 1):
            stripped = line.strip()
            if stripped and len(stripped) > 20:
                if stripped in seen:
                    self.issues.append({
                        'type': 'Duplicate Code',
                        'line': i,
                        'message': f"Possible duplicate of line {seen[stripped]}",
                        'severity': 'warning'
                    })
                else:
                    seen[stripped] = i
    
    def run_external_analyzers(self):
        """Run tools like pylint, black, etc."""
        tools = [
            ('pylint', ['--exit-zero', '--reports=n', self.file_path]),
            ('flake8', [self.file_path])
        ]
        
        for tool, args in tools:
            try:
                result = subprocess.run(
                    [tool] + args,
                    capture_output=True,
                    text=True,
                    timeout=30
                )
                if result.stdout:
                    for line in result.stdout.split('\n'):
                        if line and ('error' in line.lower() or 'warning' in line.lower()):
                            # Parse pylint/flake8 output format
                            parts = line.split(':')
                            if len(parts) >= 3:
                                line_num = parts[1] if parts[1].isdigit() else 'N/A'
                                self.issues.append({
                                    'type': tool.upper(),
                                    'line': line_num,
                                    'message': ':'.join(parts[2:]).strip(),
                                    'severity': 'error' if 'error' in line.lower() else 'warning'
                                })
            except Exception as e:
                self.issues.append({
                    'type': 'Analysis Tool',
                    'line': 'N/A',
                    'message': f"Failed to run {tool}: {str(e)}",
                    'severity': 'info'
                })
    
    def generate_refactoring_suggestions(self):
        """Generate specific refactoring suggestions based on issues"""
        suggestions = []
        
        # Group issues by type for better suggestions
        issues_by_type = {}
        for issue in self.issues:
            issues_by_type.setdefault(issue['type'], []).append(issue)
        
        # Generate suggestions based on issue types
        if 'Function Length' in issues_by_type:
            suggestions.append({
                'title': 'Extract Long Functions',
                'description': 'Consider breaking down long functions into smaller, single-purpose functions.',
                'priority': 'high',
                'examples': [f"Function at line {issue['line']}: {issue['message']}" 
                           for issue in issues_by_type['Function Length'][:3]]
            })
        
        if 'Cyclomatic Complexity' in issues_by_type:
            suggestions.append({
                'title': 'Reduce Complexity',
                'description': 'Simplify complex conditional logic using guard clauses, strategy pattern, or early returns.',
                'priority': 'high',
                'examples': [f"Function at line {issue['line']}: {issue['message']}" 
                           for issue in issues_by_type['Cyclomatic Complexity'][:3]]
            })
        
        if 'Duplicate Code' in issues_by_type:
            suggestions.append({
                'title': 'Remove Code Duplication',
                'description': 'Extract duplicate code into reusable functions or utility methods.',
                'priority': 'medium',
                'examples': [f"Line {issue['line']}: {issue['message']}" 
                           for issue in issues_by_type['Duplicate Code'][:3]]
            })
        
        if 'Line Length' in issues_by_type:
            suggestions.append({
                'title': 'Improve Readability',
                'description': 'Break long lines for better readability. Consider using intermediate variables.',
                'priority': 'low',
                'examples': [f"Line {issue['line']}: {issue['message']}" 
                           for issue in issues_by_type['Line Length'][:3]]
            })
        
        return suggestions
    
    def write_refactoring_report(self, needs_refactor: bool):
        """Write comprehensive refactoring report to refactorings.md"""
        suggestions = self.generate_refactoring_suggestions()
        
        with open('refactorings.md', 'w') as f:
            # Header
            f.write("# Code Refactoring Report\n\n")
            f.write(f"**Analysis Date:** {self.metadata['analysis_date']}\n")
            f.write(f"**File:** {self.metadata['file_name']}\n")
            f.write(f"**Status:** {'🔄 **NEEDS REFACTORING**' if needs_refactor else '✅ OK'}\n\n")
            
            # Summary
            f.write("## Summary\n\n")
            f.write(f"- **Total Issues:** {len(self.issues)}\n")
            f.write(f"- **File Size:** {self.metadata['file_size']} bytes\n")
            f.write(f"- **Total Lines:** {self.metadata['total_lines']}\n")
            
            # Issues by severity
            severity_counts = {}
            for issue in self.issues:
                severity_counts[issue['severity']] = severity_counts.get(issue['severity'], 0) + 1
            
            f.write("\n### Issues by Severity\n")
            for severity, count in severity_counts.items():
                f.write(f"- **{severity.title()}:** {count}\n")
            
            # Detailed Issues
            f.write("\n## Detailed Issues\n\n")
            f.write("| Type | Line | Severity | Message |\n")
            f.write("|------|------|----------|---------|\n")
            for issue in self.issues:
                f.write(f"| {issue['type']} | {issue['line']} | {issue['severity']} | {issue['message']} |\n")
            
            # Refactoring Suggestions
            f.write("\n## Refactoring Suggestions\n\n")
            if suggestions:
                for i, suggestion in enumerate(suggestions, 1):
                    f.write(f"### {i}. {suggestion['title']}\n")
                    f.write(f"**Priority:** {suggestion['priority'].upper()}\n\n")
                    f.write(f"{suggestion['description']}\n\n")
                    if suggestion['examples']:
                        f.write("**Examples:**\n")
                        for example in suggestion['examples']:
                            f.write(f"- {example}\n")
                    f.write("\n---\n\n")
            else:
                f.write("No specific refactoring suggestions. Code quality is good.\n")
            
            # Recommendations
            f.write("## General Recommendations\n\n")
            f.write("1. **Test Before Refactoring**: Ensure you have adequate test coverage\n")
            f.write("2. **Refactor Incrementally**: Make small, safe changes\n")
            f.write("3. **Follow PEP 8**: Use tools like black and isort for formatting\n")
            f.write("4. **Add Documentation**: Update docstrings and comments as you refactor\n")
            f.write("5. **Review Dependencies**: Ensure refactoring doesn't break API contracts\n")
        
        print(f"✓ Refactoring report written to refactorings.md")
    
    def analyze(self) -> Tuple[bool, List[str]]:
        """Run all checks"""
        checks = [
            self.check_line_length,
            self.check_function_length,
            self.check_cyclomatic_complexity,
            self.check_duplicate_code,
            self.run_external_analyzers
        ]
        
        for check in checks:
            check()
        
        # Determine if refactoring is needed
        # Consider needs refactoring if we have major issues or more than 5 total issues
        major_issues = sum(1 for issue in self.issues if issue['severity'] in ['major', 'error'])
        needs_refactor = major_issues > 0 or len(self.issues) > 5
        
        # Write the refactoring report
        self.write_refactoring_report(needs_refactor)
        
        # Convert issues to simple strings for backward compatibility
        issue_strings = [f"{issue['type']}: Line {issue['line']} - {issue['message']}" 
                        for issue in self.issues]
        
        return needs_refactor, issue_strings

def main():
    if len(sys.argv) != 2:
        print("Usage: python analyzer.py <file_path>")
        sys.exit(1)
    
    file_path = sys.argv[1]
    
    if not os.path.exists(file_path):
        print(f"Error: File '{file_path}' not found")
        sys.exit(1)
    
    analyzer = CodeAnalyzer(file_path)
    needs_refactor, issues = analyzer.analyze()
    
    # Output in Kestra-friendly format
    output = {
        "needs_refactor": needs_refactor,
        "issues": issues,
        "file": file_path,
        "issue_count": len(issues)
    }
    
    print(json.dumps(output, indent=2))
    
    # ALWAYS exit with 0 - let Kestra decide based on needs_refactor
    # instead of exiting with 1 which fails the task
    sys.exit(0)

if __name__ == "__main__":
    main()