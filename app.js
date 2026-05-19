/**
 * PayEase Full SPA Authentication & Logic Controller
 */

document.addEventListener('DOMContentLoaded', async () => {

    // ==========================================
    // DATABASE INITIALIZATION & CRYPTO
    // ==========================================
    let usersDB = JSON.parse(localStorage.getItem('pe_users')) || [];
    let payslipsDB = JSON.parse(localStorage.getItem('pe_payslips')) || [];

    // Simple SHA-256 Mock Hashing for Passwords
    async function hashPassword(message) {
        const msgBuffer = new TextEncoder().encode(message);
        const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    }

    // Initialize System with Admin if empty
    async function seedDatabase() {
        if (usersDB.length === 0) {
            const adminHash = await hashPassword('admin123');
            usersDB.push({
                id: crypto.randomUUID(),
                username: 'admin',
                hash: adminHash,
                role: 'admin',
                createdAt: new Date().toISOString(),
                status: 'Active'
            });
            localStorage.setItem('pe_users', JSON.stringify(usersDB));
        }
    }
    await seedDatabase();

    // ==========================================
    // CORE STATE & DOM ELEMENTS
    // ==========================================

    // Check Session (Auto-login)
    let currentSession = JSON.parse(sessionStorage.getItem('pe_session')) || null;

    const views = {
        login: document.getElementById('login-view'),
        employee: document.getElementById('employee-view'),
        admin: document.getElementById('admin-view')
    };

    // Auth Flags
    const authTabs = document.querySelectorAll('.auth-tab');
    const authForms = document.querySelectorAll('.auth-form');
    const signinForm = document.getElementById('signin-form');
    const signupForm = document.getElementById('signup-form');

    // Form Inputs
    const signupUsername = document.getElementById('reg-username');
    const signupPassword = document.getElementById('reg-password');
    const signinUsername = document.getElementById('login-username');
    const signinPassword = document.getElementById('login-password');
    const signupRoleRadios = document.getElementsByName('reg-role');

    // UI Feedback
    const signupErr = document.getElementById('signup-error');
    const signinErr = document.getElementById('signin-error');
    const signupSuc = document.getElementById('signup-success');

    // Admin Tabs
    const adminNavItems = document.querySelectorAll('.admin-nav-item');
    const adminTabs = document.querySelectorAll('.admin-tab');

    // ==========================================
    // AUTHENTICATION LOGIC
    // ==========================================

    function launchView() {
        Object.values(views).forEach(v => v.classList.remove('active-view'));

        if (!currentSession) {
            views.login.classList.add('active-view');
            return;
        }

        if (currentSession.role === 'admin') {
            window.location.href = 'admin-dashboard.html';
        } else {
            document.querySelectorAll('.emp-name-display').forEach(el => el.textContent = currentSession.username);
            document.querySelectorAll('#emp-avatar-display').forEach(el => el.textContent = currentSession.username[0].toUpperCase());
            document.getElementById('emp-name').value = currentSession.username;
            views.employee.classList.add('active-view');
            initEmployeeDashboard();
        }
    }

    // Toggle Sign In vs Sign Up
    authTabs.forEach(tab => {
        tab.addEventListener('click', (e) => {
            e.preventDefault();
            authTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');

            const targetId = tab.getAttribute('data-target') + '-form';
            authForms.forEach(f => f.classList.remove('active-form'));
            document.getElementById(targetId).classList.add('active-form');

            // clear msgs
            signupErr.style.display = 'none';
            signinErr.style.display = 'none';
            signupSuc.style.display = 'none';
        });
    });

    // Toggle Passwords
    document.querySelectorAll('.toggle-password').forEach(icon => {
        icon.addEventListener('click', (e) => {
            const input = e.target.previousElementSibling;
            if (input.type === 'password') {
                input.type = 'text';
                e.target.classList.replace('ph-eye', 'ph-eye-slash');
            } else {
                input.type = 'password';
                e.target.classList.replace('ph-eye-slash', 'ph-eye');
            }
        });
    });

    // Registration Handler
    signupForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = signupUsername.value.trim().toLowerCase();
        const rawPassword = signupPassword.value;
        let role = 'employee';
        for (const r of signupRoleRadios) if (r.checked) role = r.value;

        // Validation
        const exists = usersDB.find(u => u.username === username);
        if (exists) {
            signupSuc.style.display = 'none';
            signupErr.textContent = "Username already taken.";
            signupErr.style.display = 'block';
            return;
        }

        const hashed = await hashPassword(rawPassword);
        const newUser = {
            id: crypto.randomUUID(),
            username,
            hash: hashed,
            role,
            createdAt: new Date().toISOString(),
            status: 'Active'
        };

        usersDB.push(newUser);
        localStorage.setItem('pe_users', JSON.stringify(usersDB));

        signupErr.style.display = 'none';
        signupSuc.style.display = 'block';
        signupForm.reset();
    });

    // Login Handler
    signinForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = signinUsername.value.trim().toLowerCase();
        const rawPassword = signinPassword.value;

        const userRecord = usersDB.find(u => u.username === username);
        if (!userRecord) {
            signinErr.textContent = "Invalid username or password.";
            signinErr.style.display = 'block';
            return;
        }

        const hashed = await hashPassword(rawPassword);
        if (userRecord.hash !== hashed) {
            signinErr.textContent = "Invalid username or password.";
            signinErr.style.display = 'block';
            return;
        }

        // Success
        currentSession = { id: userRecord.id, username: userRecord.username, role: userRecord.role };
        sessionStorage.setItem('pe_session', JSON.stringify(currentSession));
        signinErr.style.display = 'none';
        launchView();
    });

    // Logout
    document.querySelectorAll('.logout-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            sessionStorage.removeItem('pe_session');
            currentSession = null;
            launchView();
            // Reset fields
            signinForm.reset();
        });
    });

    // ==========================================
    // EMPLOYEE OPERATIONS
    // ==========================================

    function formatCurrency(num) {
        return "₹" + Math.max(0, num).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }

    function calculateLive() {
        const name = document.getElementById('emp-name').value || "Your Name";
        const base = parseFloat(document.getElementById('emp-base').value) || 0;
        const abs = parseFloat(document.getElementById('emp-absences').value) || 0;
        const ov = parseFloat(document.getElementById('emp-overtime').value) || 0;
        const bonus = parseFloat(document.getElementById('emp-bonus').value) || 0;

        const workDays = parseFloat(document.getElementById('emp-working-days') ? document.getElementById('emp-working-days').value : 20) || 20;
        const dailyRate = base / workDays;
        const deduction = abs * dailyRate;
        const hourlyRate = dailyRate / 8;
        const overtimePay = ov * (hourlyRate * 1.5);
        const net = base - deduction + overtimePay + bonus;

        document.getElementById('preview-name').textContent = name;
        document.getElementById('preview-base').textContent = formatCurrency(base);
        document.getElementById('preview-absences-count').textContent = `(${abs} days)`;
        document.getElementById('preview-deduction').textContent = "-" + formatCurrency(deduction);
        document.getElementById('preview-overtime-count').textContent = `(${ov} hrs)`;
        document.getElementById('preview-overtime').textContent = "+" + formatCurrency(overtimePay);
        document.getElementById('preview-bonus').textContent = "+" + formatCurrency(bonus);
        document.getElementById('preview-total').textContent = formatCurrency(net);

        return { userId: currentSession.id, name, base, abs, deduction, ov, overtimePay, bonus, net, date: new Date().toISOString() };
    }

    function initEmployeeDashboard() {
        const formFields = ['emp-name', 'emp-base', 'emp-absences', 'emp-paid-leaves', 'emp-overtime', 'emp-bonus', 'emp-working-days'];
        formFields.forEach(id => {
            document.getElementById(id).addEventListener('input', () => {
                document.getElementById('submit-success').style.display = 'none';
                calculateLive();
            });
        });
        calculateLive();
    }

    // Submit Payslip
    document.getElementById('btn-generate').addEventListener('click', () => {
        if (!document.getElementById('emp-base').value) return alert("Base salary is required.");

        payslipsDB.unshift(calculateLive());
        localStorage.setItem('pe_payslips', JSON.stringify(payslipsDB));

        document.getElementById('submit-success').style.display = 'flex';
        document.getElementById('btn-download').style.display = 'block';
    });

    // Download PDF (Employee)
    document.getElementById('btn-download').addEventListener('click', () => {
        const el = document.getElementById('payslip-preview');
        html2pdf().set({
            margin: 0.5,
            filename: `${document.getElementById('emp-name').value.replace(/\s+/g, '_')}_Payslip.pdf`,
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: { scale: 2 },
            jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' }
        }).from(el).save();
    });


    // ==========================================
    // ADMIN OPERATIONS
    // ==========================================

    // Tab Router
    adminNavItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            adminNavItems.forEach(n => n.classList.remove('active'));
            item.classList.add('active');

            adminTabs.forEach(t => t.classList.remove('active-tab'));
            document.getElementById(item.getAttribute('data-tab')).classList.add('active-tab');

            // Dynamic headers
            if (item.getAttribute('data-tab') === 'admin-tab-overview') {
                document.getElementById('admin-header-title').textContent = "Admin Overview";
                document.getElementById('admin-header-sub').textContent = "Review generated payslips and metrics.";
            } else {
                document.getElementById('admin-header-title').textContent = "Team Directory";
                document.getElementById('admin-header-sub').textContent = "Manage user accounts and system access.";
            }
        });
    });

    // Admin Month Filter Logic
    function populateAdminMonthFilter() {
        payslipsDB = JSON.parse(localStorage.getItem('pe_payslips')) || [];
        const selector = document.getElementById('admin-month-selector');
        if(!selector) return;
        
        // Save current selection to restore after re-populating if possible
        const currentVal = selector.value;
        selector.innerHTML = '<option value="all">All Time</option>';
        
        const uniqueMonths = new Set();
        payslipsDB.forEach(slip => {
            const dateObj = new Date(slip.date);
            const key = dateObj.getFullYear() + "-" + String(dateObj.getMonth() + 1).padStart(2, '0');
            const display = dateObj.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
            uniqueMonths.add(JSON.stringify({key, display}));
        });
        
        // Sort newest first
        const sorted = Array.from(uniqueMonths).map(s => JSON.parse(s)).sort((a,b) => b.key.localeCompare(a.key));
        sorted.forEach(m => {
            const opt = document.createElement('option');
            opt.value = m.key;
            opt.textContent = m.display;
            selector.appendChild(opt);
        });
        
        if([...selector.options].map(o => o.value).includes(currentVal)) {
            selector.value = currentVal;
        }
    }

    if(document.getElementById('admin-month-selector')) {
        document.getElementById('admin-month-selector').addEventListener('change', renderAdminDashboard);
    }

    // Render Overview Tab
    function renderAdminDashboard() {
        populateAdminMonthFilter();
        payslipsDB = JSON.parse(localStorage.getItem('pe_payslips')) || [];
        
        const selector = document.getElementById('admin-month-selector');
        const activeFilter = selector ? selector.value : 'all';
        
        let filteredDB = payslipsDB;
        if(activeFilter !== 'all') {
            filteredDB = payslipsDB.filter(slip => {
                const d = new Date(slip.date);
                return (d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, '0')) === activeFilter;
            });
        }

        const tbody = document.getElementById('admin-table-body');
        const empty = document.getElementById('empty-state-slips');
        tbody.innerHTML = '';

        let tp = 0, to = 0;

        if (filteredDB.length === 0) {
            empty.style.display = 'block';
            tbody.parentNode.style.display = 'none';
        } else {
            empty.style.display = 'none';
            tbody.parentNode.style.display = 'table';
            filteredDB.forEach(slip => {
                tp += slip.net;
                to += slip.overtimePay;
                const tr = document.createElement('tr');
                const i = slip.name.split(" ").map(n => n[0]).join("").substring(0, 2).toUpperCase();
                tr.innerHTML = `
                    <td><div class="td-name"><div class="small-avatar bg-gradient">${i}</div>${slip.name}</div></td>
                    <td>${formatCurrency(slip.base)}</td>
                    <td style="color: #ef4444">${formatCurrency(slip.deduction)}</td>
                    <td style="color: #10b981">${formatCurrency(slip.overtimePay + slip.bonus)}</td>
                    <td class="td-net">${formatCurrency(slip.net)}</td>
                    <td class="td-date">${new Date(slip.date).toLocaleDateString()}</td>
                `;
                tbody.appendChild(tr);
            });
        }
        document.getElementById('admin-total-payout').textContent = formatCurrency(tp);
        document.getElementById('admin-total-overtime').textContent = formatCurrency(to);
        document.getElementById('admin-slip-count').textContent = filteredDB.length;
        renderAdminCharts(filteredDB);
    }

    function renderAdminCharts(filteredDB) {
        const chart = document.getElementById('admin-chart');
        chart.innerHTML = '';
        if (filteredDB.length === 0) return;
        const maxNet = Math.max(...filteredDB.map(s => s.net), 100);
        filteredDB.slice(0, 10).reverse().forEach(slip => {
            const ext = ((slip.overtimePay + slip.bonus) / slip.net) * 100;
            const bas = 100 - ext;
            chart.innerHTML += `
                <div class="bar-group">
                    <div class="bar-column" style="height: ${(slip.net / maxNet) * 100}%">
                        <div class="bar-extra" style="height: ${ext}%" title="Additions"></div>
                        <div class="bar-base" style="height: ${bas}%" title="Base"></div>
                    </div>
                    <div class="bar-label">${slip.name.split(" ")[0]}</div>
                </div>
            `;
        });
    }

    document.getElementById('refresh-admin-slips').addEventListener('click', renderAdminDashboard);

    // Render Users Database Tab
    function renderTeamDirectory(query = "") {
        const udb = JSON.parse(localStorage.getItem('pe_users')) || [];
        const tbody = document.getElementById('admin-users-body');
        const empty = document.getElementById('empty-state-users');
        tbody.innerHTML = '';

        const filtered = udb.filter(u => u.username.includes(query.toLowerCase()));

        if (filtered.length === 0) {
            empty.style.display = 'block';
            tbody.parentNode.style.display = 'none';
        } else {
            empty.style.display = 'none';
            tbody.parentNode.style.display = 'table';
            filtered.forEach(u => {
                const tr = document.createElement('tr');
                const init = u.username[0].toUpperCase();
                const bclass = u.role === 'admin' ? 'bg-dark' : 'bg-gradient';
                tr.innerHTML = `
                    <td><div class="td-name"><div class="small-avatar ${bclass}">${init}</div>${u.username}</div></td>
                    <td><span style="text-transform: capitalize; font-weight:600; color:var(--text-gray);">${u.role}</span></td>
                    <td class="td-date">${new Date(u.createdAt).toLocaleDateString()}</td>
                    <td><span class="status-badge">${u.status}</span></td>
                    <td><button class="btn-icon" title="View"><i class="ph ph-dots-three-outline"></i></button></td>
                `;
                tbody.appendChild(tr);
            });
        }
    }

    document.getElementById('user-search-input').addEventListener('input', (e) => {
        renderTeamDirectory(e.target.value);
    });

    // Boot App
    launchView();
});
