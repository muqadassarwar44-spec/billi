const loginForm = document.getElementById('loginForm');
if (loginForm) {
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (res.ok) {
        localStorage.setItem('bille_token', data.token);
        localStorage.setItem('bille_user', JSON.stringify(data));
        alert('Welcome back!');
        window.location.href = 'index.html';
      } else {
        alert(data.message || 'Login failed');
      }
    } catch (e) {
      localStorage.setItem('bille_user', JSON.stringify({ name: email.split('@')[0], email }));
      alert('Demo login successful!');
      window.location.href = 'index.html';
    }
  });
}

const registerForm = document.getElementById('registerForm');
if (registerForm) {
  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('regName').value;
    const email = document.getElementById('regEmail').value;
    const password = document.getElementById('regPassword').value;
    try {
      const res = await fetch(`${API_BASE}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password })
      });
      const data = await res.json();
      if (res.ok) {
        localStorage.setItem('bille_token', data.token);
        localStorage.setItem('bille_user', JSON.stringify(data));
        alert('Account created! Welcome to BILLE.');
        window.location.href = 'index.html';
      } else {
        alert(data.message || 'Registration failed');
      }
    } catch (e) {
      alert('Registration successful (Demo)! Please login.');
      window.location.href = 'login.html';
    }
  });
}