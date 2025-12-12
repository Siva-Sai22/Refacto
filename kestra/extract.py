import json
import re
import sys

def main():
    report_file = sys.argv[1]
    
    try:
        with open(report_file, 'r') as f:
            content = f.read()
        
        # Function to extract sections properly
        def extract_section(content, start_marker, end_marker=None):
            if end_marker:
                pattern = re.escape(start_marker) + r'(.*?)' + re.escape(end_marker)
                match = re.search(pattern, content, re.DOTALL)
                return match.group(1).strip() if match else ""
            else:
                # Extract to end of file
                pattern = re.escape(start_marker) + r'(.*)'
                match = re.search(pattern, content, re.DOTALL)
                return match.group(1).strip() if match else ""
        
        summary = extract_section(content, '## Summary', '## Detailed Issues')
        severity = extract_section(content, '### Issues by Severity', '## Detailed Issues')
        top_issues = extract_section(content, '## Detailed Issues', '## Refactoring Suggestions')
        recommendations = extract_section(content, '## General Recommendations')
        
        # Clean up the sections but preserve formatting
        # Remove extra blank lines but keep markdown structure
        def clean_markdown(text):
            if not text:
                return ""
            # Remove leading/trailing whitespace and normalize line endings
            text = text.strip().replace('\r\n', '\n')
            # Replace multiple blank lines with single blank lines
            text = re.sub(r'\n\s*\n\s*\n', '\n\n', text)
            return text
        
        output = {
            "SUMMARY": clean_markdown(summary),
            "SEVERITY": clean_markdown(severity),
            "TOP_ISSUES": clean_markdown(top_issues),
            "RECOMMENDATIONS": clean_markdown(recommendations)
        }
        
        print('::{"outputs":' + json.dumps(output) + '}::')
        
    except Exception as e:
        print(f'Error: {str(e)}', file=sys.stderr)
        print('::{"outputs":{"SUMMARY":"","SEVERITY":"","TOP_ISSUES":"","RECOMMENDATIONS":""}}::')

if __name__ == "__main__":
    if len(sys.argv) != 2:
        print("Usage: python extract.py <report_file>")
        sys.exit(1)
    main()