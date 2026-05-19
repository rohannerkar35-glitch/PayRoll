document.addEventListener('DOMContentLoaded', () => {
    
    // ==========================================
    // AUTHENTICATION & SESSION
    // ==========================================
    let currentSession = JSON.parse(sessionStorage.getItem('pe_session')) || null;
    
    // Protect the route
    if (!currentSession || currentSession.role !== 'admin') {
        window.location.href = 'app.html';
        return; // Stop execution
    }

    // Set Admin Name
    const profileNameEl = document.querySelector('.profile-name');
    const avatarEl = document.querySelector('.avatar');
    if (profileNameEl) profileNameEl.textContent = currentSession.username;
    if (avatarEl) avatarEl.textContent = currentSession.username[0].toUpperCase();

    // Logout
    const logoutBtn = document.getElementById('admin-logout');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            sessionStorage.removeItem('pe_session');
            window.location.href = 'app.html';
        });
    }

    // ==========================================
    // TAB SWITCHING
    // ==========================================
    const navItems = document.querySelectorAll('.nav-item[data-tab]');
    const tabContents = document.querySelectorAll('.tab-content');

    navItems.forEach(item => {
        item.addEventListener('click', () => {
            navItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');

            tabContents.forEach(tab => {
                tab.classList.remove('active');
                tab.style.display = 'none';
            });

            const targetId = item.getAttribute('data-tab');
            const targetTab = document.getElementById(targetId);
            
            if(targetTab) {
                targetTab.style.display = 'block';
                setTimeout(() => {
                    targetTab.classList.add('active');
                }, 10);
            }
        });
    });

    // ==========================================
    // INTERACTIVITY (NOTIFICATIONS & CALCULATORS)
    // ==========================================

    // Notification Button
    const notifBtn = document.getElementById('notif-btn');
    const notifBadge = document.getElementById('notif-badge');
    if (notifBtn) {
        notifBtn.addEventListener('click', () => {
            if (notifBadge) notifBadge.style.display = 'none';
            alert("No new notifications at this time.");
        });
    }

    // Payroll Recalculate Logic
    const recalcBtn = document.querySelector('.calc-section .btn-cta');
    if (recalcBtn) {
        recalcBtn.addEventListener('click', () => {
            const btnText = recalcBtn.innerHTML;
            recalcBtn.innerHTML = '<i class="ph ph-spinner ph-spin"></i> Calculating...';
            
            setTimeout(() => {
                // Inputs
                const baseInput = document.getElementById('calc-base');
                const otInput = document.getElementById('calc-ot');
                const bonusInput = document.getElementById('calc-bonus');
                const leavesInput = document.getElementById('calc-leaves');
                const paidLeavesInput = document.getElementById('calc-paid-leaves');
                
                const base = baseInput ? parseFloat(baseInput.value) || 0 : 0;
                const otHours = otInput ? parseFloat(otInput.value) || 0 : 0;
                const bonus = bonusInput ? parseFloat(bonusInput.value) || 0 : 0;
                const unpaidLeaves = leavesInput ? parseFloat(leavesInput.value) || 0 : 0;
                // Paid leaves don't deduct salary, but we parse it anyway
                const paidLeaves = paidLeavesInput ? parseFloat(paidLeavesInput.value) || 0 : 0;
                
                // Math
                const dailyWage = base / 26; // Assuming 26 working days
                const hourlyRate = dailyWage / 8; // Assuming 8 hr/day
                const otPay = otHours * (hourlyRate * 1.5);
                const leaveDeduct = unpaidLeaves * dailyWage;
                
                const taxable = Math.max(0, base + otPay + bonus - leaveDeduct);
                const tax = taxable * 0.15; // 15% standard
                const health = 150;
                const net = taxable - tax - health;
                
                // Format
                const fmt = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });
                
                // Output
                const bdBase = document.getElementById('bd-base');
                const bdOt = document.getElementById('bd-ot');
                const bdBonus = document.getElementById('bd-bonus');
                const bdLeave = document.getElementById('bd-leave');
                const bdTax = document.getElementById('bd-tax');
                const bdHealth = document.getElementById('bd-health');
                const bdNet = document.getElementById('bd-net');
                
                if (bdBase) bdBase.textContent = fmt.format(base);
                if (bdOt) bdOt.textContent = '+' + fmt.format(otPay);
                if (bdBonus) bdBonus.textContent = '+' + fmt.format(bonus);
                if (bdLeave) bdLeave.textContent = '-' + fmt.format(leaveDeduct);
                if (bdTax) bdTax.textContent = '-' + fmt.format(tax);
                if (bdHealth) bdHealth.textContent = '-' + fmt.format(health);
                if (bdNet) bdNet.textContent = fmt.format(net);
                
                recalcBtn.innerHTML = '<i class="ph ph-check"></i> Updated';
                setTimeout(() => {
                    recalcBtn.innerHTML = btnText;
                }, 2000);
            }, 600);
        });
    }

    // Quick Salary Calculator (Tab: Calculator)
    const quickCalcBtn = document.getElementById('btn-quick-calc');
    if (quickCalcBtn) {
        quickCalcBtn.addEventListener('click', () => {
            const base = parseFloat(document.getElementById('quick-base').value) || 0;
            const allowance = parseFloat(document.getElementById('quick-allowance').value) || 0;
            const deduction = parseFloat(document.getElementById('quick-deduction').value) || 0;
            
            const net = base + allowance - deduction;
            
            // Format currency
            const formatter = new Intl.NumberFormat('en-IN', {
                style: 'currency',
                currency: 'INR',
            });
            
            document.getElementById('quick-result').textContent = formatter.format(net);
            
            // Add a little pop animation
            const resultEl = document.getElementById('quick-result');
            resultEl.style.transform = 'scale(1.1)';
            setTimeout(() => {
                resultEl.style.transform = 'scale(1)';
            }, 200);
        });
    }

    // Add Employee Mock
    const addEmpBtn = document.getElementById('btn-add-employee');
    const empTableBody = document.getElementById('emp-table-body');
    if (addEmpBtn && empTableBody) {
        addEmpBtn.addEventListener('click', () => {
            const name = prompt("Enter new employee's full name:");
            if (!name) return;

            const email = name.toLowerCase().replace(/\s+/g, '.') + '@company.com';
            const init = name.charAt(0).toUpperCase();
            const newId = 'EMP-' + Math.floor(Math.random() * 900 + 100);
            
            const deptInput = prompt("Enter employee's department (e.g., Engineering, HR, Sales):");
            const dept = deptInput ? deptInput.trim() : 'Engineering';
            
            const salaryInput = prompt("Enter employee's base salary (in ₹):");
            const baseSalary = salaryInput && !isNaN(salaryInput) ? parseFloat(salaryInput) : Math.floor(Math.random() * 5000 + 4000);
            
            const formatter = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
            
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>
                    <div class="emp-cell">
                        <div class="avatar" style="background: var(--primary);">${init}</div>
                        <div>
                            <div class="emp-name">${name}</div>
                            <div class="emp-email">${newId}</div>
                        </div>
                    </div>
                </td>
                <td>
                    <div style="font-weight: 600;">${dept}</div>
                    <div style="font-size: 0.8rem; color: var(--text-muted);">Department</div>
                </td>
                <td style="font-weight: 700;">${formatter.format(baseSalary)}</td>
                <td>
                    <div style="font-weight: 600;">26 Days</div>
                    <div style="font-size: 0.8rem; color: var(--text-muted);">0 Paid, 0 Unpaid</div>
                </td>
                <td>
                    <div style="font-weight: 600;">No Bonus</div>
                    <div style="font-size: 0.8rem; color: var(--text-muted);">0h OT</div>
                </td>
                <td style="font-weight: 800; color: var(--primary);">${formatter.format(baseSalary)}</td>
                <td><span class="status-badge status-active"><i class="ph-fill ph-check-circle"></i> Paid</span></td>
                <td>
                    <div class="action-btns">
                        <button class="btn-icon-small"><i class="ph ph-pencil-simple"></i></button>
                        <button class="btn-icon-small"><i class="ph ph-eye"></i></button>
                    </div>
                </td>
            `;
            
            empTableBody.prepend(tr);
            
            tr.style.opacity = '0';
            tr.style.transform = 'translateY(-10px)';
            tr.style.transition = 'all 0.3s ease';
            
            setTimeout(() => {
                tr.style.opacity = '1';
                tr.style.transform = 'translateY(0)';
            }, 10);
        });
    }

    // Dark Mode Toggle
    const darkModeBtn = document.getElementById('dark-mode-toggle');
    if (darkModeBtn) {
        
        // Check saved preference
        if (localStorage.getItem('pe_dark_mode') === 'true') {
            document.body.classList.add('dark-mode');
            darkModeBtn.classList.add('active');
        }

        darkModeBtn.addEventListener('click', () => {
            const isDark = document.body.classList.toggle('dark-mode');
            darkModeBtn.classList.toggle('active', isDark);
            localStorage.setItem('pe_dark_mode', isDark ? 'true' : 'false');
        });
    }

    // Export CSV
    const exportCsvBtn = document.getElementById('btn-export-csv');
    if (exportCsvBtn) {
        exportCsvBtn.addEventListener('click', () => {
            const table = document.querySelector('.modern-table');
            if (!table) return;
            
            let csvContent = "data:text/csv;charset=utf-8,";
            
            // Get headers
            const headers = [];
            table.querySelectorAll('th').forEach(th => headers.push(th.innerText));
            csvContent += headers.join(",") + "\n";
            
            // Get rows
            const rows = table.querySelectorAll('tbody tr');
            rows.forEach(row => {
                const rowData = [];
                row.querySelectorAll('td').forEach((td, index) => {
                    // For the first column (Employee), extract name only
                    if (index === 0) {
                        const nameEl = td.querySelector('.emp-name');
                        rowData.push(nameEl ? '"' + nameEl.innerText + '"' : '"' + td.innerText.trim() + '"');
                    } else if (index === 7) {
                        // skip actions column
                    } else {
                        rowData.push('"' + td.innerText.replace(/"/g, '""').trim() + '"');
                    }
                });
                csvContent += rowData.join(",") + "\n";
            });
            
            const encodedUri = encodeURI(csvContent);
            const link = document.createElement("a");
            link.setAttribute("href", encodedUri);
            link.setAttribute("download", "employees.csv");
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        });
    }

    // Event Delegation for Work Actions and Leave Requests
    document.addEventListener('click', (e) => {
        const btn = e.target.closest('button');
        if (!btn) return;

        // Employee Work Actions (Edit / View)
        if (btn.classList.contains('btn-icon-small')) {
            const icon = btn.querySelector('i');
            if (icon) {
                const modal = document.getElementById('emp-modal');
                const title = document.getElementById('modal-title');
                const nameInput = document.getElementById('modal-emp-name');
                const idInput = document.getElementById('modal-emp-id');
                const roleInput = document.getElementById('modal-emp-role');
                const salaryInput = document.getElementById('modal-emp-salary');
                const saveBtn = document.getElementById('save-modal');

                if (icon.classList.contains('ph-pencil-simple') || icon.classList.contains('ph-eye')) {
                    const row = btn.closest('tr');
                    if (row && modal) {
                        const name = row.querySelector('.emp-name').innerText;
                        const empId = row.querySelector('.emp-email').innerText;
                        const role = row.querySelectorAll('td')[1].querySelector('div').innerText;
                        const salary = row.querySelectorAll('td')[2].innerText;

                        nameInput.value = name;
                        idInput.value = empId;
                        roleInput.value = role;
                        salaryInput.value = salary;

                        if (icon.classList.contains('ph-pencil-simple')) {
                            title.innerText = 'Edit Employee';
                            nameInput.removeAttribute('readonly');
                            roleInput.removeAttribute('readonly');
                            salaryInput.removeAttribute('readonly');
                            saveBtn.style.display = 'inline-flex';
                            
                            saveBtn.onclick = () => {
                                row.querySelector('.emp-name').innerText = nameInput.value;
                                row.querySelectorAll('td')[1].querySelector('div').innerText = roleInput.value;
                                row.querySelectorAll('td')[2].innerText = salaryInput.value;
                                modal.classList.remove('active');
                            };
                        } else {
                            title.innerText = 'View Details';
                            nameInput.setAttribute('readonly', 'true');
                            roleInput.setAttribute('readonly', 'true');
                            salaryInput.setAttribute('readonly', 'true');
                            saveBtn.style.display = 'none';
                        }
                        
                        modal.classList.add('active');
                    }
                } 
                // Leave Requests Actions (Approve / Reject)
                else if (icon.classList.contains('ph-check')) {
                    const actionContainer = btn.closest('.action-btns');
                    if (actionContainer && actionContainer.parentElement) {
                        const leaveCard = actionContainer.parentElement;
                        
                        // Visual update on card
                        leaveCard.style.opacity = '0.7';
                        leaveCard.style.backgroundColor = 'rgba(5, 150, 105, 0.05)';
                        actionContainer.innerHTML = '<span style="color: #059669; font-weight: 600;"><i class="ph-fill ph-check-circle"></i> Approved</span>';
                        
                        // Find employee in directory and update status to 'On Leave'
                        const empNameEl = leaveCard.querySelector('.emp-name');
                        if (empNameEl) {
                            const empName = empNameEl.innerText.trim();
                            const rows = document.querySelectorAll('#emp-table-body tr');
                            rows.forEach(row => {
                                const nameCell = row.querySelector('.emp-name');
                                if (nameCell && nameCell.innerText.trim() === empName) {
                                    // Status is usually the 7th column (index 6)
                                    const statusTd = row.querySelectorAll('td')[6];
                                    if (statusTd) {
                                        statusTd.innerHTML = '<span class="status-badge status-leave"><i class="ph-fill ph-clock"></i> On Leave</span>';
                                    }
                                }
                            });
                        }
                    }
                } else if (icon.classList.contains('ph-x')) {
                    const actionContainer = btn.closest('.action-btns');
                    if (actionContainer && actionContainer.parentElement) {
                        const leaveCard = actionContainer.parentElement;
                        leaveCard.style.opacity = '0.7';
                        leaveCard.style.backgroundColor = 'rgba(225, 29, 72, 0.05)';
                        actionContainer.innerHTML = '<span style="color: #E11D48; font-weight: 600;"><i class="ph-fill ph-x-circle"></i> Rejected</span>';
                    }
                }
            }
        }
    });

    // Modal Close logic
    const modal = document.getElementById('emp-modal');
    const closeBtn = document.getElementById('close-modal');
    const cancelBtn = document.getElementById('cancel-modal');

    if (modal && closeBtn && cancelBtn) {
        closeBtn.addEventListener('click', () => modal.classList.remove('active'));
        cancelBtn.addEventListener('click', () => modal.classList.remove('active'));
        modal.addEventListener('click', (e) => {
            if (e.target === modal) modal.classList.remove('active');
        });
    }

    // Generate Payroll
    const genPayrollBtn = document.getElementById('btn-generate-payroll');
    if (genPayrollBtn) {
        genPayrollBtn.addEventListener('click', () => {
            const originalText = genPayrollBtn.innerHTML;
            genPayrollBtn.innerHTML = '<i class="ph ph-spinner ph-spin"></i> Generating...';
            setTimeout(() => {
                genPayrollBtn.innerHTML = '<i class="ph-fill ph-check-circle"></i> Success!';
                setTimeout(() => {
                    genPayrollBtn.innerHTML = originalText;
                }, 3000);
            }, 1500);
        });
    }

    // Filter Employees
    const filterEmpBtn = document.getElementById('btn-filter-emp');
    if (filterEmpBtn) {
        filterEmpBtn.addEventListener('click', () => {
            const searchTerm = prompt("Enter Department or Role to filter (leave blank to show all):");
            if (searchTerm === null) return; // cancelled
            const rows = document.querySelectorAll('#emp-table-body tr');
            rows.forEach(row => {
                const roleCell = row.querySelectorAll('td')[1];
                if (!roleCell) return;
                const roleText = roleCell.innerText.toLowerCase();
                if (roleText.includes(searchTerm.toLowerCase())) {
                    row.style.display = '';
                } else {
                    row.style.display = 'none';
                }
            });
        });
    }

    // Sort Employees
    const sortEmpBtn = document.getElementById('btn-sort-emp');
    let sortAsc = true;
    if (sortEmpBtn) {
        sortEmpBtn.addEventListener('click', () => {
            const tbody = document.getElementById('emp-table-body');
            const rows = Array.from(tbody.querySelectorAll('tr'));
            
            rows.sort((a, b) => {
                const nameA = a.querySelector('.emp-name').innerText.toLowerCase();
                const nameB = b.querySelector('.emp-name').innerText.toLowerCase();
                if (nameA < nameB) return sortAsc ? -1 : 1;
                if (nameA > nameB) return sortAsc ? 1 : -1;
                return 0;
            });
            
            rows.forEach(row => tbody.appendChild(row));
            sortAsc = !sortAsc;
        });
    }

    // Payroll Configurations
    const empSelect = document.getElementById('payroll-emp-select');
    const monthSelect = document.getElementById('payroll-month-select');
    const calcBaseInput = document.getElementById('calc-base');
    const payrollRecalcBtn = document.querySelector('.calc-section .btn-cta');

    if (empSelect && calcBaseInput && payrollRecalcBtn) {
        empSelect.addEventListener('change', (e) => {
            calcBaseInput.value = e.target.value;
            payrollRecalcBtn.click(); // trigger the calculation animation
        });
    }
    if (monthSelect && payrollRecalcBtn) {
        monthSelect.addEventListener('change', () => {
            payrollRecalcBtn.click();
        });
    }

    // Reports & Analytics - Dynamic Chart Generation
    function generateReportsChart() {
        // (Existing code for Reports Dept Chart)
        const chartContainer = document.getElementById('reports-dept-chart');
        if (!chartContainer) return;
        
        const rows = document.querySelectorAll('#emp-table-body tr');
        const deptTotals = {};
        let maxTotal = 0;
        
        // Aggregate salaries by department
        rows.forEach(row => {
            const roleCell = row.querySelectorAll('td')[1];
            const salaryCell = row.querySelectorAll('td')[5];
            
            if (roleCell && salaryCell) {
                const deptDivs = roleCell.querySelectorAll('div');
                if (deptDivs.length > 1) {
                    const dept = deptDivs[1].innerText.trim();
                    const salaryText = salaryCell.innerText.replace(/[^0-9.]/g, '');
                    const salary = parseFloat(salaryText) || 0;
                    
                    if (!deptTotals[dept]) deptTotals[dept] = 0;
                    deptTotals[dept] += salary;
                }
            }
        });
        
        // Find max for scaling
        for (const dept in deptTotals) {
            if (deptTotals[dept] > maxTotal) maxTotal = deptTotals[dept];
        }
        
        // Colors palette
        const colors = ['var(--primary)', 'var(--accent)', '#9A86E9', 'var(--primary-light)', '#F59E0B', '#10B981'];
        let colorIndex = 0;
        
        // Generate chart HTML
        chartContainer.innerHTML = '';
        
        // Format for labels
        const fmt = new Intl.NumberFormat('en-IN', { notation: 'compact', maximumFractionDigits: 1 });
        
        for (const dept in deptTotals) {
            const total = deptTotals[dept];
            // Calculate height relative to 250px max
            const height = maxTotal > 0 ? Math.max((total / maxTotal) * 250, 20) : 20; 
            const color = colors[colorIndex % colors.length];
            colorIndex++;
            
            const barHTML = `
                <div style="width: 15%; min-width: 60px; display: flex; flex-direction: column; align-items: center; gap: 8px;">
                    <span style="font-size: 0.75rem; font-weight: 700; color: var(--text-muted);">₹${fmt.format(total)}</span>
                    <div style="background: ${color}; width: 100%; height: ${height}px; border-radius: 6px 6px 0 0; transition: height 1s cubic-bezier(0.4, 0, 0.2, 1);"></div>
                    <span style="font-size: 0.8rem; font-weight: 600; text-align: center;">${dept}</span>
                </div>
            `;
            chartContainer.innerHTML += barHTML;
        }
    }

    // Monthly Expenses Overview - Dynamic Chart Generation
    function generateMonthlyExpensesChart() {
        const chartContainer = document.getElementById('overview-expenses-chart');
        if (!chartContainer) return;
        
        // Calculate current total payroll
        const rows = document.querySelectorAll('#emp-table-body tr');
        let currentTotal = 0;
        rows.forEach(row => {
            const salaryCell = row.querySelectorAll('td')[5];
            if (salaryCell) {
                const salaryText = salaryCell.innerText.replace(/[^0-9.]/g, '');
                currentTotal += parseFloat(salaryText) || 0;
            }
        });

        if (currentTotal === 0) currentTotal = 316500; // Fallback if table is empty

        // Generate past 5 months data (Simulating slight growth)
        const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        const today = new Date();
        const currentMonthIndex = today.getMonth(); // 0-indexed
        
        const expensesData = [];
        const growthFactors = [0.82, 0.88, 0.94, 0.97, 1.0]; // Growing up to 100% current total
        
        for (let i = 4; i >= 0; i--) {
            let mIndex = currentMonthIndex - i;
            if (mIndex < 0) mIndex += 12; // Handle year wrap
            
            expensesData.push({
                month: monthNames[mIndex],
                total: currentTotal * growthFactors[4 - i]
            });
        }
        
        const maxTotal = currentTotal; // Since it's growing, current is max
        const fmt = new Intl.NumberFormat('en-IN', { notation: 'compact', maximumFractionDigits: 1 });
        
        chartContainer.innerHTML = '';
        
        expensesData.forEach((data, index) => {
            // max height available is ~200px (accounting for labels)
            const height = Math.max((data.total / maxTotal) * 200, 20);
            // Highlight current month
            const isCurrentMonth = (index === 4);
            const color = isCurrentMonth ? 'var(--primary-light)' : 'var(--primary)';
            
            const barHTML = `
                <div style="width: 100%; display: flex; flex-direction: column; justify-content: flex-end; align-items: center; gap: 8px;">
                    <span style="font-size: 0.75rem; font-weight: 700; color: var(--text-muted); opacity: 0; animation: fadeIn 0.5s forwards ${index * 0.1}s;">₹${fmt.format(data.total)}</span>
                    <div style="background: ${color}; width: 40px; border-radius: 6px 6px 0 0; height: 0px; animation: growBar${index} 1s cubic-bezier(0.4, 0, 0.2, 1) forwards;"></div>
                    <span style="font-size: 0.8rem; font-weight: 600; color: var(--text-muted);">${data.month}</span>
                    <style>
                        @keyframes growBar${index} {
                            from { height: 0px; }
                            to { height: ${height}px; }
                        }
                        @keyframes fadeIn {
                            to { opacity: 1; }
                        }
                    </style>
                </div>
            `;
            chartContainer.innerHTML += barHTML;
        });
    }
    // Tax Breakdown - Dynamic Chart Generation
    function generateTaxBreakdownChart() {
        const container = document.getElementById('tax-breakdown-container');
        if (!container) return;
        
        const rows = document.querySelectorAll('#emp-table-body tr');
        let totalGross = 0;
        let empCount = 0;
        
        // Reverse calculate gross based on net and standard Indian deductions
        rows.forEach(row => {
            const salaryCell = row.querySelectorAll('td')[5];
            if (salaryCell) {
                const salaryText = salaryCell.innerText.replace(/[^0-9.]/g, '');
                const net = parseFloat(salaryText) || 0;
                totalGross += net / 0.85; // Rough estimate of gross
                empCount++;
            }
        });
        
        if (totalGross === 0) {
            totalGross = 316500 / 0.85; 
            empCount = 10;
        }

        // Standard Indian Breakdown Proportions
        const incomeTax = totalGross * 0.10; // TDS
        const provFund = totalGross * 0.12;  // EPF
        const healthIns = empCount * 1500;   // Medical
        
        const totalDeductions = incomeTax + provFund + healthIns;
        
        const pctTax = Math.round((incomeTax / totalDeductions) * 100);
        const pctPF = Math.round((provFund / totalDeductions) * 100);
        const pctMed = 100 - pctTax - pctPF;
        
        container.innerHTML = `
            <div>
                <div style="display:flex; justify-content:space-between; margin-bottom:8px; font-weight:600; font-size:0.9rem;">
                    <span>Income Tax (TDS)</span> <span>${pctTax}%</span>
                </div>
                <div class="progress-bar-bg">
                    <div class="progress-bar-fill" style="width: 0%; transition: width 1.5s cubic-bezier(0.4, 0, 0.2, 1);" data-target="${pctTax}%"></div>
                </div>
            </div>
            <div>
                <div style="display:flex; justify-content:space-between; margin-bottom:8px; font-weight:600; font-size:0.9rem;">
                    <span>Provident Fund (EPF)</span> <span>${pctPF}%</span>
                </div>
                <div class="progress-bar-bg">
                    <div class="progress-bar-fill" style="width: 0%; background: var(--accent); transition: width 1.5s cubic-bezier(0.4, 0, 0.2, 1);" data-target="${pctPF}%"></div>
                </div>
            </div>
            <div>
                <div style="display:flex; justify-content:space-between; margin-bottom:8px; font-weight:600; font-size:0.9rem;">
                    <span>Health Insurance</span> <span>${pctMed}%</span>
                </div>
                <div class="progress-bar-bg">
                    <div class="progress-bar-fill" style="width: 0%; background: #9A86E9; transition: width 1.5s cubic-bezier(0.4, 0, 0.2, 1);" data-target="${pctMed}%"></div>
                </div>
            </div>
        `;
        
        // Trigger animation
        setTimeout(() => {
            const fills = container.querySelectorAll('.progress-bar-fill');
            fills.forEach(fill => {
                fill.style.width = fill.getAttribute('data-target');
            });
        }, 100);
    }

    // Attendance Progress - Dynamic Chart Generation
    function generateAttendanceProgressChart() {
        const container = document.getElementById('attendance-progress-container');
        if (!container) return;
        
        const rows = document.querySelectorAll('#emp-table-body tr');
        let totalExpectedDays = 0;
        let totalLeaveDays = 0;
        let totalAbsentDays = 0; 
        
        rows.forEach(row => {
            const attendanceCell = row.querySelectorAll('td')[3]; // Attendance is 4th column
            if (attendanceCell) {
                const text = attendanceCell.innerText; 
                // match numbers from strings like "26 Days", "1 Paid", "0 Unpaid"
                const daysMatch = text.match(/(\d+)\s+Days/i);
                const paidMatch = text.match(/(\d+)\s+Paid/i);
                const unpaidMatch = text.match(/(\d+)\s+Unpaid/i);
                
                const days = daysMatch ? parseInt(daysMatch[1]) : 26;
                const paid = paidMatch ? parseInt(paidMatch[1]) : 0;
                const unpaid = unpaidMatch ? parseInt(unpaidMatch[1]) : 0;
                
                // Get Work Days from config (default 26)
                const storedSettings = JSON.parse(localStorage.getItem('pe_settings')) || {};
                const workDays = storedSettings.workDays ? parseInt(storedSettings.workDays) : 26;
                
                totalExpectedDays += workDays;
                // Since 'Days' in table often means 'Present Days', let's trust our extraction:
                totalLeaveDays += paid; // Paid leaves
                totalAbsentDays += unpaid; // Unpaid leaves (absences)
            }
        });
        
        if (totalExpectedDays === 0) totalExpectedDays = 260;
        
        const totalPresentDays = totalExpectedDays - totalLeaveDays - totalAbsentDays;
        
        const pctPresent = Math.round((totalPresentDays / totalExpectedDays) * 100);
        const pctLeave = Math.round((totalLeaveDays / totalExpectedDays) * 100);
        const pctAbsent = 100 - pctPresent - pctLeave; 
        
        container.innerHTML = `
            <div>
                <div style="display:flex; justify-content:space-between; margin-bottom:8px; font-weight:600;">
                    <span>Present</span> <span>${pctPresent}%</span>
                </div>
                <div class="progress-bar-bg">
                    <div class="progress-bar-fill" style="width: 0%; background: #059669; transition: width 1.5s cubic-bezier(0.4, 0, 0.2, 1);" data-target="${pctPresent}%"></div>
                </div>
            </div>
            <div>
                <div style="display:flex; justify-content:space-between; margin-bottom:8px; font-weight:600;">
                    <span>On Leave (Paid)</span> <span>${pctLeave}%</span>
                </div>
                <div class="progress-bar-bg">
                    <div class="progress-bar-fill" style="width: 0%; background: var(--accent); transition: width 1.5s cubic-bezier(0.4, 0, 0.2, 1);" data-target="${pctLeave}%"></div>
                </div>
            </div>
            <div>
                <div style="display:flex; justify-content:space-between; margin-bottom:8px; font-weight:600;">
                    <span>Absent (Unpaid)</span> <span>${pctAbsent}%</span>
                </div>
                <div class="progress-bar-bg">
                    <div class="progress-bar-fill" style="width: 0%; background: #E11D48; transition: width 1.5s cubic-bezier(0.4, 0, 0.2, 1);" data-target="${pctAbsent}%"></div>
                </div>
            </div>
        `;
        
        // Trigger animation
        setTimeout(() => {
            const fills = container.querySelectorAll('.progress-bar-fill');
            fills.forEach(fill => {
                fill.style.width = fill.getAttribute('data-target');
            });
        }, 100);
    }
    
    // Initial generation
    generateReportsChart();
    generateMonthlyExpensesChart();
    generateTaxBreakdownChart();
    generateAttendanceProgressChart();

    // Global Search for Employees
    const globalSearch = document.getElementById('global-search');
    if (globalSearch) {
        globalSearch.addEventListener('input', (e) => {
            const searchTerm = e.target.value.toLowerCase().trim();
            const rows = document.querySelectorAll('#emp-table-body tr');
            
            // Auto switch to Employees tab if typing and not already there
            const empTabNav = document.querySelector('.nav-item[data-tab="tab-employees"]');
            const empTabContent = document.getElementById('tab-employees');
            if (searchTerm.length > 0 && empTabNav && empTabContent && !empTabContent.classList.contains('active')) {
                document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
                empTabNav.classList.add('active');
                document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
                empTabContent.classList.add('active');
            }

            // Filter rows by text content
            rows.forEach(row => {
                const rowText = row.innerText.toLowerCase();
                if (rowText.includes(searchTerm)) {
                    row.style.display = '';
                } else {
                    row.style.display = 'none';
                }
            });
        });
    }

    // Platform Settings - Company Profile
    const cNameInput = document.getElementById('setting-company-name');
    const cCurrSelect = document.getElementById('setting-currency');
    const cWorkDays = document.getElementById('setting-work-days');
    const btnSaveProfile = document.getElementById('btn-save-profile');

    if (cNameInput && btnSaveProfile) {
        // Load Settings
        const storedSettings = JSON.parse(localStorage.getItem('pe_settings'));
        if (storedSettings) {
            if (storedSettings.companyName) cNameInput.value = storedSettings.companyName;
            if (storedSettings.currency) cCurrSelect.value = storedSettings.currency;
            if (storedSettings.workDays) cWorkDays.value = storedSettings.workDays;
        }

        // Save Settings
        btnSaveProfile.addEventListener('click', () => {
            const newSettings = {
                companyName: cNameInput.value,
                currency: cCurrSelect.value,
                workDays: cWorkDays.value
            };
            localStorage.setItem('pe_settings', JSON.stringify(newSettings));
            
            // Re-render attendance if work days changed
            generateAttendanceProgressChart();

            // Success feedback
            const originalText = btnSaveProfile.innerHTML;
            btnSaveProfile.innerHTML = '<i class="ph-fill ph-check"></i> Profile Saved';
            btnSaveProfile.style.background = '#059669'; // Green success color
            
            setTimeout(() => {
                btnSaveProfile.innerHTML = originalText;
                btnSaveProfile.style.background = '';
            }, 2000);
        });
    }

});
