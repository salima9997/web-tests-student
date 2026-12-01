export async function login(request, credentials) {
  const res = await request.post('/api/v1/auth/login', {
    data: credentials,
  });

  if (!res.ok()) {
    throw new Error('Ошибка входа: ' + res.status());
  }

  return res.json();
}

export async function applyAuthToLocalStorage(page, auth) {
  await page.addInitScript(({ token, user }) => {
    localStorage.setItem('auth_token', token);

    localStorage.setItem('auth_user', JSON.stringify(user));

    localStorage.setItem(
      'auth-storage',
      JSON.stringify({
        state: {
          token,
          user,
        },
        version: 0,
      })
    );
  }, auth);
}