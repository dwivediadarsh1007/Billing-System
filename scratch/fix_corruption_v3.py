import os
import re

def fix_file(filepath):
    try:
        with open(filepath, 'r', encoding='utf-8') as f:
            content = f.read()
        
        original_content = content
        
        # Restore corrupted property accessors
        # The pattern seems to be 'rs.' replaced by '?'
        content = content.replace('newErro?name', 'newErrors.name')
        content = content.replace('newErro?code', 'newErrors.code')
        content = content.replace('newErro?price', 'newErrors.price')
        content = content.replace('newErro?gst', 'newErrors.gst')
        content = content.replace('newErro?stock', 'newErrors.stock')
        content = content.replace('newErro?submit', 'newErrors.submit')
        content = content.replace('newErro?email', 'newErrors.email')
        content = content.replace('newErro?phone', 'newErrors.phone')
        content = content.replace('newErro?shopName', 'newErrors.shopName')
        content = content.replace('newErro?ownerName', 'newErrors.ownerName')
        content = content.replace('newErro?password', 'newErrors.password')
        content = content.replace('newErro?confirmPassword', 'newErrors.confirmPassword')
        
        content = content.replace('heade?get', 'headers.get')
        content = content.replace('custome?length', 'customers.length')
        content = content.replace('custome?filter', 'customers.filter')
        content = content.replace('custome?map', 'customers.map')
        content = content.replace('use?map', 'users.map')
        content = content.replace('custome?name', 'customer.name') # Wait, maybe customers.name
        content = content.replace('custome?email', 'customer.email')
        content = content.replace('use?id', 'user.id') # user.id -> use + rs. + id? No. 
        # Wait, user.id -> u + s. + e + r. + id?
        # Let's check: user.id
        # rs. is not in user.id.
        # But maybe my previous replacement matched 'r.i'? No.
        
        # Let's look at BusinessAccounts.js again:
        # {use?map((user) => (
        # Here 'users.map' became 'use?map'. 
        # rs.map -> ?map. YES.
        
        # General pattern: any lowercase word ending in 'e' followed by '?map' is probably 'ers.map'
        content = content.replace('use?map', 'users.map')
        content = content.replace('custome?map', 'customers.map')
        
        # Fix totalCustomers: custome?length
        content = content.replace('custome?length', 'customers.length')
        
        # Fix headers: response.heade?get
        content = content.replace('heade?get', 'headers.get')

        if content != original_content:
            with open(filepath, 'w', encoding='utf-8') as f:
                f.write(content)
            print(f"Fixed (Pass 3): {filepath}")
            
    except Exception as e:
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
