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
        
        # Check if this is AI-assisted mode
        is_ai_mode = "AI-Assisted" in content or "Gemini" in content
        
        if is_ai_mode:
            # AI-assisted mode: extract user request and Gemini response
            summary = extract_section(content, '## Summary', '## Detailed Issues')
            user_request = extract_section(content, '## User Request', '## Summary')
            # The AI suggestions are in "Refactoring Suggestions" section
            ai_suggestions = extract_section(content, '## Refactoring Suggestions', '## General Recommendations')
            recommendations = extract_section(content, '## General Recommendations')
            
            # For AI mode, use AI suggestions as the main content
            output = {
                "SUMMARY": clean_markdown(summary),
                "SEVERITY": "",  # Not applicable for AI mode
                "TOP_ISSUES": clean_markdown(ai_suggestions),  # This is the Gemini response
                "RECOMMENDATIONS": clean_markdown(recommendations),
                "USER_REQUEST": clean_markdown(user_request)
            }
        else:
            # Static analysis mode: original extraction logic
            summary = extract_section(content, '## Summary', '## Detailed Issues')
            severity = extract_section(content, '### Issues by Severity', '## Detailed Issues')
            top_issues = extract_section(content, '## Detailed Issues', '## Refactoring Suggestions')
            recommendations = extract_section(content, '## General Recommendations')
            
            output = {
                "SUMMARY": clean_markdown(summary),
                "SEVERITY": clean_markdown(severity),
                "TOP_ISSUES": clean_markdown(top_issues),
                "RECOMMENDATIONS": clean_markdown(recommendations),
                "USER_REQUEST": ""
            }
        
        print('::{"outputs":' + json.dumps(output) + '}::')
        
    except Exception as e:
        print(f'Error: {str(e)}', file=sys.stderr)
        print('::{"outputs":{"SUMMARY":"","SEVERITY":"","TOP_ISSUES":"","RECOMMENDATIONS":"","USER_REQUEST":""}}::')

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

if __name__ == "__main__":
    if len(sys.argv) != 2:
        print("Usage: python extract.py <report_file>")
        sys.exit(1)
    main()