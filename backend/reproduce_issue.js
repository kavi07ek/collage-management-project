const reproduce = async () => {
    try {
        console.log('Logging in as admin...');
        const loginRes = await fetch('http://localhost:5001/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: 'admin@college.edu',
                password: 'admin123'
            })
        });

        const loginData = await loginRes.json();
        if (!loginRes.ok) {
            console.error('Login failed:', loginData);
            return;
        }

        const { token, user } = loginData;
        console.log('Logged in successfully. User role:', user.role);

        console.log('Attempting to delete department with ID 3 (EEE)...');
        const deleteRes = await fetch('http://localhost:5001/api/admin/departments/3', {
            method: 'DELETE',
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const deleteData = await deleteRes.json();
        if (deleteRes.ok) {
            console.log('Delete successful!');
        } else {
            console.error('Delete failed:', deleteRes.status, deleteData);
        }

    } catch (error) {
        console.error('Error during reproduction:', error.message);
    }
}

reproduce();
