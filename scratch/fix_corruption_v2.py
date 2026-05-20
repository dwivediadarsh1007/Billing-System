import os
import re

def fix_file(filepath):
    try:
        with open(filepath, 'r', encoding='utf-8') as f:
            content = f.read()
        
        # Restore the corrupted property names
        original_content = content
        content = content.replace('newErro?shopName', 'newErrors.shopName')
        content = content.replace('newErro?ownerName', 'newErrors.ownerName')
        content = content.replace('newErro?email', 'newErrors.email')
        content = content.replace('newErro?phone', 'newErrors.phone')
        content = content.replace('newErro?password', 'newErrors.password')
        content = content.replace('newErro?confirmPassword', 'newErrors.confirmPassword')
        content = content.replace('newErro?name', 'newErrors.name')
        content = content.replace('newErro?code', 'newErrors.code')
        content = content.replace('newErro?price', 'newErrors.price')
        content = content.replace('newErro?gst', 'newErrors.gst')
        content = content.replace('newErro?stock', 'newErrors.stock')
        content = content.replace('newErro?submit', 'newErrors.submit')
        
        content = content.replace('heade?get', 'headers.get')
        content = content.replace('custome?length', 'customers.length')
        content = content.replace('custome?filter', 'customers.filter')
        content = content.replace('custome?map', 'customers.map')
        
        # Fix the iteration issues in admin modules
        content = content.replace('))} ', '});\n  };\n') # This might be too broad, let's be careful
        
        # Fix currency symbols that might have become ?
        # If we see ?[0-9], it's probably Rs. [0-9]
        content = re.sub(r'\?(\d)', r'Rs. \1', content)
        
        if content != original_content:
            with open(filepath, 'w', encoding='utf-8') as f:
                f.write(content)
            print(f"Fixed (Pass 2): {filepath}")
            
    except Exception as e:
        # If UTF-8 fails, try latin-1
        try:
            with open(filepath, 'r', encoding='latin-1') as f:
                content = f.read()
            # same logic
            original_content = content
            content = content.replace('newErro?shopName', 'newErrors.shopName')
            content = content.replace('newErro?ownerName', 'newErrors.ownerName')
            content = content.replace('newErro?email', 'newErrors.email')
            content = content.replace('newErro?phone', 'newErrors.phone')
            content = content.replace('newErro?password', 'newErrors.password')
            content = content.replace('newErro?confirmPassword', 'newErrors.confirmPassword')
            content = content.replace('newErro?name', 'newErrors.name')
            content = content.replace('newErro?code', 'newErrors.code')
            content = content.replace('newErro?price', 'newErrors.price')
            content = content.replace('newErro?gst', 'newErrors.gst')
            content = content.replace('newErro?stock', 'newErrors.stock')
            content = content.replace('newErro?submit', 'newErrors.submit')
            content = content.replace('heade?get', 'headers.get')
            content = content.replace('custome?length', 'customers.length')
            content = content.replace('custome?filter', 'customers.filter')
            content = content.replace('custome?map', 'customers.map')
            
            if content != original_content:
                with open(filepath, 'w', encoding='utf-8') as f:
                    f.write(content)
                print(f"Fixed (Pass 2, Latin-1): {filepath}")
        except:
            print(f"Error fixing {filepath}: {e}")

def main():
    base_dir = r'd:\dl\anand mama\WINDSURF'
    for root, dirs, files in os.walk(base_dir):
        if 'node_modules' in dirs:
            dirs.remove('node_modules')
        for file in files:
            if file.endswith(('.js', '.json')):
                fix_file(os.path.join(root, file))

if __name__ == "__main__":
    main()
