import os
import re

directories_to_scan = [
    '/Users/supawitnarakanta/Downloads/SMS-Frontend-17-3-2569',
    '/Users/supawitnarakanta/Downloads/student-management-system'
]

exclude_dirs = {'node_modules', '.next', '.git', 'uploads', '.vscode'}

replacements = [
    (r"Students", r"Teachers"),
    (r"students", r"teachers"),
    (r"Student", r"Teacher"),
    (r"student", r"teacher"),
    (r"STUDENTS", r"TEACHERS"),
    (r"STUDENT", r"TEACHER"),
    (r"นักศึกษา", r"อาจารย์"),
    (r"นักเรียน", r"อาจารย์"),
    (r"รหัสนักศึกษา", r"รหัสอาจารย์"),
    (r"กำลังศึกษา", r"ทำงาน"),
    (r"สำเร็จการศึกษา", r"ลาออก"),
    (r"พักการศึกษา", r"พักงาน"),
]

# Rename contents
for root_dir in directories_to_scan:
    for dirpath, dirnames, filenames in os.walk(root_dir):
        # Exclude directories
        dirnames[:] = [d for d in dirnames if d not in exclude_dirs]
        
        for filename in filenames:
            if filename == 'refactor.py' or filename.endswith('.png') or filename.endswith('.jpg') or filename.endswith('.pdf') or filename.endswith('.pptx') or filename.endswith('.bak') or filename == 'package-lock.json' or filename == '.DS_Store':
                continue
                
            filepath = os.path.join(dirpath, filename)
            try:
                with open(filepath, 'r', encoding='utf-8') as f:
                    content = f.read()
                
                new_content = content
                for old, new in replacements:
                    new_content = new_content.replace(old, new)
                
                if new_content != content:
                    with open(filepath, 'w', encoding='utf-8') as f:
                        f.write(new_content)
                    print(f"Updated content in {filepath}")
            except UnicodeDecodeError:
                print(f"Skipping binary file {filepath}")
            except Exception as e:
                print(f"Failed to read/write {filepath}: {e}")

# Rename files and directories (bottom-up to avoid breaking paths)
for root_dir in directories_to_scan:
    for dirpath, dirnames, filenames in os.walk(root_dir, topdown=False):
        # Exclude directories
        dirnames[:] = [d for d in dirnames if d not in exclude_dirs]
        
        for filename in filenames:
            if filename == 'refactor.py' or filename == 'package-lock.json':
                continue
            
            new_filename = filename
            for old, new in replacements:
                if old in new_filename and old.isalpha():
                    new_filename = new_filename.replace(old, new)
            
            if "student" in new_filename.lower():
                new_filename = new_filename.replace('student', 'teacher').replace('Student', 'Teacher')
            
            if new_filename != filename:
                old_path = os.path.join(dirpath, filename)
                new_path = os.path.join(dirpath, new_filename)
                try:
                    os.rename(old_path, new_path)
                    print(f"Renamed file {old_path} -> {new_filename}")
                except Exception as e:
                    print(f"Failed to rename {old_path}: {e}")
                    
        for dirname in dirnames:
            if dirname in exclude_dirs:
                continue
            
            new_dirname = dirname
            for old, new in replacements:
                if old in new_dirname and old.isalpha():
                    new_dirname = new_dirname.replace(old, new)
            
            if "student" in new_dirname.lower():
                new_dirname = new_dirname.replace('student', 'teacher').replace('Student', 'Teacher')
                    
            if new_dirname != dirname:
                old_path = os.path.join(dirpath, dirname)
                new_path = os.path.join(dirpath, new_dirname)
                try:
                    os.rename(old_path, new_path)
                    print(f"Renamed dir {old_path} -> {new_dirname}")
                except Exception as e:
                    print(f"Failed to rename {old_path}: {e}")
