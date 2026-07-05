import os
import glob
import re

html_files = glob.glob('*.html')

new_block = '''          <div class="auth-buttons ms-3 d-none d-lg-flex gap-3 align-items-center">
            <a href="login.html" class="nav-link px-0" title="Sign In" style="color: var(--text-primary);"><i data-lucide="log-in"></i></a>
            <a href="signup.html" class="nav-link px-0" title="Sign Up" style="color: var(--gold-primary);"><i data-lucide="user-plus"></i></a>
          </div>

          <!-- Mobile CTAs -->
          <div class="header-ctas-mobile w-100 mt-3 d-lg-none d-flex gap-2">
            <a href="login.html" class="btn-premium btn-premium-secondary flex-fill py-2 mb-2 d-flex align-items-center justify-content-center gap-2" style="background: transparent; color: var(--text-primary); border-color: var(--border-color);"><i data-lucide="log-in" style="width: 18px; height: 18px;"></i> Sign In</a>
            <a href="signup.html" class="btn-premium btn-premium-primary flex-fill py-2 mb-2 d-flex align-items-center justify-content-center gap-2"><i data-lucide="user-plus" style="width: 18px; height: 18px;"></i> Sign Up</a>
          </div>'''

pattern = re.compile(r'          <div class="auth-buttons ms-3 d-none d-lg-flex gap-3 align-items-center">.*?</div>.*?<!-- Mobile CTAs -->.*?<div class="header-ctas-mobile w-100 mt-3 d-lg-none">.*?</div>', re.DOTALL)

for f in html_files:
    with open(f, 'r', encoding='utf-8') as file:
        content = file.read()
    
    if pattern.search(content):
        content = pattern.sub(new_block, content)
        with open(f, 'w', encoding='utf-8') as file:
            file.write(content)
        print(f"Updated {f}")
