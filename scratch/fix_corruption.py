import os
import re

def fix_file(filepath):
    try:
        with open(filepath, 'rb') as f:
            content = f.read()
        
        # We need to replace the mangled bytes. 
        # UTF-8 for ₹ is b'\xe2\x82\xb9'
        # UTF-8 for â‚¹ is b'\xc3\xa2\xe2\x80\x9a\xc2\xb9'
        
        corrupted_utf8 = b'\xe2\x82\xb9'
        mangled_win1252 = b'\xc3\xa2\xe2\x80\x9a\xc2\xb9'
        
        new_content = content.replace(mangled_win1252, b'rs.')
        new_content = new_content.replace(corrupted_utf8, b'rs.')
        
        # Also handle any other '?' mangling if they were saved as literal '?' 
        # (Though that's risky, let's stick to the byte sequences first)
        
        if new_content != content:
            with open(filepath, 'wb') as f:
                f.write(new_content)
            print(f"Fixed: {filepath}")
    except Exception as e:
        print(f"Error fixing {filepath}: {e}")

def main():
    base_dir = r'd:\dl\anand mama\WINDSURF'
    for root, dirs, files in os.walk(base_dir):
        if 'node_modules' in dirs:
            dirs.remove('node_modules')
        for file in files:
            if file.endswith(('.js', '.json', '.css')):
                fix_file(os.path.join(root, file))

if __name__ == "__main__":
    main()
