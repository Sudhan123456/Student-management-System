/* ============================= */
/* STUDENT MANAGEMENT SYSTEM     */
/* ============================= */

// ============================= 
// STATE MANAGEMENT
// ============================= 
class StudentManagementSystem {
    constructor() {
        this.students = [];
        this.departments = [];
        this.currentEditId = null;
        this.currentDeleteId = null;
        this.currentDeleteDeptId = null;
        this.isSorted = false;
        this.loadData();
        this.initializeEventListeners();
        this.initializeTheme();
        this.populateDepartmentSelects();
        this.displayDepartments();
        this.updateDashboard();
    }

    // ===========================
    // INITIALIZATION
    // ===========================
    initializeEventListeners() {
        // Navigation
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => this.handleNavigation(e));
        });

        // Student Form
        document.getElementById('studentForm').addEventListener('submit', (e) => this.handleAddStudent(e));

        // Department Form
        document.getElementById('departmentForm').addEventListener('submit', (e) => this.handleAddDepartment(e));

        // Search and Filter
        document.getElementById('searchInput').addEventListener('input', () => this.filterAndDisplayStudents());
        document.getElementById('departmentFilter').addEventListener('change', () => this.filterAndDisplayStudents());
        document.getElementById('yearFilter').addEventListener('change', () => this.filterAndDisplayStudents());
        document.getElementById('sortBtn').addEventListener('click', () => this.toggleSort());

        // Delete Modal
        document.getElementById('confirmDeleteBtn').addEventListener('click', () => this.confirmDelete());
        document.getElementById('cancelDeleteBtn').addEventListener('click', () => this.closeDeleteModal());

        // Delete Department Modal
        document.getElementById('confirmDeleteDeptBtn').addEventListener('click', () => this.confirmDeleteDept());
        document.getElementById('cancelDeleteDeptBtn').addEventListener('click', () => this.closeDeletDeptModal());

        // Edit Modal
        document.getElementById('editForm').addEventListener('submit', (e) => this.handleEditStudent(e));
        document.getElementById('closeEditModalBtn').addEventListener('click', () => this.closeEditModal());
        document.getElementById('saveEditBtn').addEventListener('click', () => this.submitEditForm());

        // Theme Toggle
        document.getElementById('themeToggle').addEventListener('click', () => this.toggleTheme());

        // Export
        document.getElementById('exportBtn').addEventListener('click', () => this.exportData());
        document.getElementById('printBtn').addEventListener('click', () => this.printReport());

        // Close modal when clicking outside
        document.getElementById('deleteModal').addEventListener('click', (e) => {
            if (e.target.id === 'deleteModal') this.closeDeleteModal();
        });

        document.getElementById('editModal').addEventListener('click', (e) => {
            if (e.target.id === 'editModal') this.closeEditModal();
        });

        document.getElementById('deleteDeptModal').addEventListener('click', (e) => {
            if (e.target.id === 'deleteDeptModal') this.closeDeletDeptModal();
        });
    }

    initializeTheme() {
        const savedTheme = localStorage.getItem('theme') || 'light';
        document.body.classList.toggle('dark-theme', savedTheme === 'dark');
        this.updateThemeIcon();
    }

    // ===========================
    // NAVIGATION
    // ===========================
    handleNavigation(e) {
        e.preventDefault();

        // Remove active class from all links
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
        });

        // Add active class to clicked link
        e.target.closest('.nav-link').classList.add('active');

        // Hide all sections
        document.querySelectorAll('.section').forEach(section => {
            section.classList.remove('active');
        });

        // Show selected section
        const sectionId = e.target.closest('.nav-link').getAttribute('data-section');
        document.getElementById(sectionId).classList.add('active');

        // Update reports when Reports section is opened
        if (sectionId === 'reports') {
            this.updateReports();
        }
    }

    navigateTo(sectionId) {
        // Remove active class from all links
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
        });

        // Add active class to matching link
        document.querySelector(`[data-section="${sectionId}"]`).classList.add('active');

        // Hide all sections
        document.querySelectorAll('.section').forEach(section => {
            section.classList.remove('active');
        });

        // Show selected section
        document.getElementById(sectionId).classList.add('active');

        if (sectionId === 'reports') {
            this.updateReports();
        }
    }

    // ===========================
    // STUDENT OPERATIONS
    // ===========================
    handleAddStudent(e) {
        e.preventDefault();

        // Get form values
        const name = document.getElementById('studentName').value.trim();
        const regNumber = document.getElementById('registerNumber').value.trim();
        const department = document.getElementById('department').value;
        const year = document.getElementById('year').value;
        const email = document.getElementById('email').value.trim();

        // Validate
        if (!this.validateForm(name, regNumber, department, year, email)) {
            return;
        }

        // Check for duplicate registration number
        if (this.students.some(student => student.regNumber === regNumber)) {
            this.showToast('Registration number already exists!', 'error');
            return;
        }

        // Create student object
        const student = {
            id: Date.now(),
            name,
            regNumber,
            department,
            year,
            email,
            createdAt: new Date().toISOString()
        };

        // Add to array and save
        this.students.push(student);
        this.saveData();
        this.updateDashboard();

        // Reset form
        document.getElementById('studentForm').reset();
        this.showToast('✓ Student added successfully!', 'success');

        // Navigate to students section
        this.navigateTo('students');
    }

    handleEditStudent(e) {
        e.preventDefault();
    }

    submitEditForm() {
        const name = document.getElementById('editStudentName').value.trim();
        const regNumber = document.getElementById('editRegisterNumber').value.trim();
        const department = document.getElementById('editDepartment').value;
        const year = document.getElementById('editYear').value;
        const email = document.getElementById('editEmail').value.trim();

        // Validate
        if (!name || !regNumber || !department || !year || !email) {
            this.showToast('Please fill all fields!', 'error');
            return;
        }

        // Check for duplicate registration number (excluding current student)
        if (this.students.some(student => student.regNumber === regNumber && student.id !== this.currentEditId)) {
            this.showToast('Registration number already exists!', 'error');
            return;
        }

        // Find and update student
        const student = this.students.find(s => s.id === this.currentEditId);
        if (student) {
            student.name = name;
            student.regNumber = regNumber;
            student.department = department;
            student.year = year;
            student.email = email;
            student.updatedAt = new Date().toISOString();

            this.saveData();
            this.updateDashboard();
            this.filterAndDisplayStudents();
            this.closeEditModal();
            this.showToast('✓ Student updated successfully!', 'success');
        }
    }

    // ===========================
    // DEPARTMENT OPERATIONS
    // ===========================
    handleAddDepartment(e) {
        e.preventDefault();

        const code = document.getElementById('deptCode').value.trim().toUpperCase();
        const name = document.getElementById('deptName').value.trim();
        const head = document.getElementById('deptHead').value.trim();

        // Clear previous errors
        document.getElementById('deptCodeError').textContent = '';
        document.getElementById('deptNameError').textContent = '';

        let isValid = true;

        if (!code) {
            document.getElementById('deptCodeError').textContent = 'Department code is required';
            isValid = false;
        }

        if (!name) {
            document.getElementById('deptNameError').textContent = 'Department name is required';
            isValid = false;
        }

        if (!isValid) return;

        // Check for duplicate code
        if (this.departments.some(dept => dept.code === code)) {
            this.showToast('Department code already exists!', 'error');
            return;
        }

        // Create department object
        const department = {
            id: Date.now(),
            code,
            name,
            head,
            createdAt: new Date().toISOString()
        };

        this.departments.push(department);
        this.saveData();
        this.populateDepartmentSelects();
        this.displayDepartments();
        this.updateDashboard();

        document.getElementById('departmentForm').reset();
        this.showToast('✓ Department added successfully!', 'success');
    }

    populateDepartmentSelects() {
        const selects = ['department', 'editDepartment', 'departmentFilter'];

        selects.forEach(selectId => {
            const select = document.getElementById(selectId);
            if (!select) return;

            const currentValue = select.value;
            const existingOptions = select.querySelectorAll('option:first-child');

            // Keep the first option and remove others
            while (select.options.length > 1) {
                select.remove(1);
            }

            // Add departments
            this.departments.forEach(dept => {
                const option = document.createElement('option');
                option.value = dept.code;
                option.textContent = `${dept.code} - ${dept.name}`;
                select.appendChild(option);
            });

            select.value = currentValue;
        });
    }

    displayDepartments() {
        const container = document.getElementById('departmentsList');

        if (this.departments.length === 0) {
            container.innerHTML = '<p class="empty-message">No departments available. Add a new department to get started.</p>';
            return;
        }

        container.innerHTML = this.departments.map(dept => {
            const studentCount = this.students.filter(s => s.department === dept.code).length;
            return `
                <div class="department-card">
                    <div class="dept-card-header">
                        <span class="dept-code">${this.escapeHtml(dept.code)}</span>
                        <div class="dept-actions">
                            <button class="btn btn-primary btn-small btn-icon" 
                                    onclick="sms.openEditDeptModal(${dept.id})" 
                                    title="Edit">✏️</button>
                            <button class="btn btn-danger btn-small btn-icon" 
                                    onclick="sms.openDeleteDeptModal(${dept.id})" 
                                    title="Delete">🗑️</button>
                        </div>
                    </div>
                    <div class="dept-name-text">${this.escapeHtml(dept.name)}</div>
                    ${dept.head ? `<div class="dept-head-text">👤 Head: ${this.escapeHtml(dept.head)}</div>` : ''}
                    <div class="dept-stats-mini">
                        <div class="dept-stat-mini">
                            <span class="dept-stat-value">${studentCount}</span>
                            <span class="dept-stat-label">Students</span>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }

    openEditDeptModal(id) {
        const dept = this.departments.find(d => d.id === id);
        if (!dept) return;

        this.currentEditId = id;
        // TODO: Add edit department modal implementation
        this.showToast('Edit department feature coming soon!', 'warning');
    }

    // ===========================
    // VALIDATION
    // ===========================
    validateForm(name, regNumber, department, year, email) {
        // Clear previous errors
        document.querySelectorAll('.error-message').forEach(msg => msg.textContent = '');

        let isValid = true;

        if (!name) {
            document.getElementById('nameError').textContent = 'Name is required';
            isValid = false;
        }

        if (!regNumber) {
            document.getElementById('regError').textContent = 'Registration number is required';
            isValid = false;
        }

        if (!department) {
            document.getElementById('deptError').textContent = 'Department is required';
            isValid = false;
        }

        if (!year) {
            document.getElementById('yearError').textContent = 'Year is required';
            isValid = false;
        }

        if (!email || !this.isValidEmail(email)) {
            document.getElementById('emailError').textContent = 'Valid email is required';
            isValid = false;
        }

        return isValid;
    }

    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    // ===========================
    // DISPLAY STUDENTS
    // ===========================
    filterAndDisplayStudents() {
        const searchTerm = document.getElementById('searchInput').value.toLowerCase();
        const departmentFilter = document.getElementById('departmentFilter').value;
        const yearFilter = document.getElementById('yearFilter').value;

        let filtered = this.students.filter(student => {
            const matchesSearch = student.name.toLowerCase().includes(searchTerm) ||
                                student.regNumber.toLowerCase().includes(searchTerm);
            const matchesDept = !departmentFilter || student.department === departmentFilter;
            const matchesYear = !yearFilter || student.year === yearFilter;

            return matchesSearch && matchesDept && matchesYear;
        });

        // Apply sort if enabled
        if (this.isSorted) {
            filtered.sort((a, b) => a.name.localeCompare(b.name));
        }

        this.displayStudents(filtered);
    }

    displayStudents(studentsToDisplay) {
        const tableBody = document.getElementById('studentsTableBody');

        if (studentsToDisplay.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="6" class="empty-message">
                        No students found. Try adjusting your filters.
                    </td>
                </tr>
            `;
            return;
        }

        tableBody.innerHTML = studentsToDisplay.map(student => `
            <tr class="student-row" data-id="${student.id}">
                <td><strong>${this.escapeHtml(student.name)}</strong></td>
                <td>${this.escapeHtml(student.regNumber)}</td>
                <td>${this.getDepartmentFullName(student.department)}</td>
                <td>${this.getYearText(student.year)}</td>
                <td>${this.escapeHtml(student.email)}</td>
                <td>
                    <div class="action-buttons">
                        <button class="btn btn-primary btn-small btn-icon" 
                                onclick="sms.openEditModal(${student.id})" 
                                title="Edit">✏️</button>
                        <button class="btn btn-danger btn-small btn-icon" 
                                onclick="sms.openDeleteModal(${student.id})" 
                                title="Delete">🗑️</button>
                    </div>
                </td>
            </tr>
        `).join('');

        // Add row hover effect
        document.querySelectorAll('.student-row').forEach(row => {
            row.addEventListener('click', (e) => {
                if (!e.target.closest('.btn')) {
                    row.classList.toggle('selected');
                }
            });
        });
    }

    // ===========================
    // EDIT OPERATIONS
    // ===========================
    openEditModal(id) {
        const student = this.students.find(s => s.id === id);
        if (!student) return;

        this.currentEditId = id;

        document.getElementById('editStudentName').value = student.name;
        document.getElementById('editRegisterNumber').value = student.regNumber;
        document.getElementById('editDepartment').value = student.department;
        document.getElementById('editYear').value = student.year;
        document.getElementById('editEmail').value = student.email;

        document.getElementById('editModal').classList.remove('hidden');
    }

    closeEditModal() {
        document.getElementById('editModal').classList.add('hidden');
        this.currentEditId = null;
    }

    // ===========================
    // DELETE OPERATIONS
    // ===========================
    openDeleteModal(id) {
        const student = this.students.find(s => s.id === id);
        if (!student) return;

        this.currentDeleteId = id;
        document.getElementById('deleteMessage').textContent = 
            `Are you sure you want to delete ${this.escapeHtml(student.name)}? This action cannot be undone.`;
        document.getElementById('deleteModal').classList.remove('hidden');
    }

    closeDeleteModal() {
        document.getElementById('deleteModal').classList.add('hidden');
        this.currentDeleteId = null;
    }

    confirmDelete() {
        const student = this.students.find(s => s.id === this.currentDeleteId);
        if (!student) return;

        const studentName = student.name;
        this.students = this.students.filter(s => s.id !== this.currentDeleteId);
        this.saveData();
        this.updateDashboard();
        this.filterAndDisplayStudents();
        this.closeDeleteModal();
        this.showToast(`✓ ${studentName} deleted successfully!`, 'success');
    }

    openDeleteDeptModal(id) {
        const dept = this.departments.find(d => d.id === id);
        if (!dept) return;

        this.currentDeleteDeptId = id;
        const studentCount = this.students.filter(s => s.department === dept.code).length;

        document.getElementById('deleteDeptMessage').textContent = 
            `Are you sure you want to delete the ${this.escapeHtml(dept.name)} department? This action cannot be undone.`;
        document.getElementById('deptStudentCount').textContent = 
            studentCount > 0 
                ? `⚠️ This department has ${studentCount} student(s). They will not be deleted.`
                : `✓ This department has no students assigned.`;

        document.getElementById('deleteDeptModal').classList.remove('hidden');
    }

    closeDeletDeptModal() {
        document.getElementById('deleteDeptModal').classList.add('hidden');
        this.currentDeleteDeptId = null;
    }

    confirmDeleteDept() {
        const dept = this.departments.find(d => d.id === this.currentDeleteDeptId);
        if (!dept) return;

        const deptName = dept.name;
        this.departments = this.departments.filter(d => d.id !== this.currentDeleteDeptId);
        this.saveData();
        this.populateDepartmentSelects();
        this.displayDepartments();
        this.updateDashboard();
        this.closeDeletDeptModal();
        this.showToast(`✓ ${deptName} deleted successfully!`, 'success');
    }

    // ===========================
    // DASHBOARD & REPORTS
    // ===========================
    updateDashboard() {
        // Total students
        document.getElementById('totalStudents').textContent = this.students.length;

        // Total departments
        document.getElementById('totalDepartments').textContent = this.departments.length;

        // Average students per department
        const avgPerDept = this.departments.length > 0 
            ? Math.round(this.students.length / this.departments.length)
            : 0;
        document.getElementById('avgStudentsPerDept').textContent = avgPerDept;

        // Department stats
        this.updateDepartmentStats();

        // Recent students
        this.updateRecentStudents();

        // Year stats
        this.updateYearStats();
    }

    updateDepartmentStats() {
        const deptCounts = {};
        this.students.forEach(student => {
            deptCounts[student.department] = (deptCounts[student.department] || 0) + 1;
        });

        const deptStatsDiv = document.getElementById('departmentStats');

        if (Object.keys(deptCounts).length === 0) {
            deptStatsDiv.innerHTML = '<p class="empty-message">No data available</p>';
            return;
        }

        deptStatsDiv.innerHTML = Object.entries(deptCounts)
            .map(([dept, count]) => `
                <div class="dept-item">
                    <span class="dept-name">${this.getDepartmentFullName(dept)}</span>
                    <span class="dept-count">${count}</span>
                </div>
            `)
            .join('');
    }

    updateRecentStudents() {
        const recentDiv = document.getElementById('recentStudents');

        if (this.students.length === 0) {
            recentDiv.innerHTML = '<p class="empty-message">No students yet</p>';
            return;
        }

        const recent = [...this.students]
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
            .slice(0, 5);

        recentDiv.innerHTML = recent.map(student => `
            <div class="recent-student-item">
                <div class="recent-student-info">
                    <span class="recent-student-name">${this.escapeHtml(student.name)}</span>
                    <span class="recent-student-detail">${this.escapeHtml(student.regNumber)} • ${student.year} Year</span>
                </div>
                <span class="recent-student-badge">${this.getDepartmentCode(student.department)}</span>
            </div>
        `).join('');
    }

    updateYearStats() {
        const yearCounts = {};
        this.students.forEach(student => {
            yearCounts[student.year] = (yearCounts[student.year] || 0) + 1;
        });

        const yearStatsDiv = document.getElementById('yearStats');

        if (Object.keys(yearCounts).length === 0) {
            yearStatsDiv.innerHTML = '<p class="empty-message">No data available</p>';
            return;
        }

        yearStatsDiv.innerHTML = ['1', '2', '3', '4'].map(year => `
            <div class="year-stat-item">
                <div class="year-label">${this.getYearText(year)}</div>
                <div class="year-count">${yearCounts[year] || 0}</div>
            </div>
        `).join('');
    }

    updateReports() {
        this.updateDepartmentReport();
        this.updateYearReport();
    }

    updateDepartmentReport() {
        const deptCounts = {};
        this.students.forEach(student => {
            deptCounts[student.department] = (deptCounts[student.department] || 0) + 1;
        });

        const reportDiv = document.getElementById('reportDepartment');

        if (Object.keys(deptCounts).length === 0) {
            reportDiv.innerHTML = '<p class="empty-message">No data available</p>';
            return;
        }

        reportDiv.innerHTML = Object.entries(deptCounts)
            .map(([dept, count]) => `
                <div class="report-item">
                    <span>${this.getDepartmentFullName(dept)}</span>
                    <strong>${count} students</strong>
                </div>
            `)
            .join('');
    }

    updateYearReport() {
        const yearCounts = {};
        this.students.forEach(student => {
            yearCounts[student.year] = (yearCounts[student.year] || 0) + 1;
        });

        const reportDiv = document.getElementById('reportYear');

        if (Object.keys(yearCounts).length === 0) {
            reportDiv.innerHTML = '<p class="empty-message">No data available</p>';
            return;
        }

        reportDiv.innerHTML = Object.entries(yearCounts)
            .sort((a, b) => a[0] - b[0])
            .map(([year, count]) => `
                <div class="report-item">
                    <span>${this.getYearText(year)}</span>
                    <strong>${count} students</strong>
                </div>
            `)
            .join('');
    }

    // ===========================
    // SORTING
    // ===========================
    toggleSort() {
        this.isSorted = !this.isSorted;
        const btn = document.getElementById('sortBtn');
        btn.textContent = this.isSorted ? '✓ Sort A-Z' : 'Sort A-Z';
        btn.classList.toggle('btn-primary', this.isSorted);
        btn.classList.toggle('btn-secondary', !this.isSorted);
        this.filterAndDisplayStudents();
    }

    // ===========================
    // EXPORT & PRINT
    // ===========================
    exportData() {
        if (this.students.length === 0) {
            this.showToast('No data to export!', 'warning');
            return;
        }

        const exportObject = {
            students: this.students,
            departments: this.departments,
            exportedAt: new Date().toISOString(),
            totalStudents: this.students.length,
            totalDepartments: this.departments.length
        };

        const dataStr = JSON.stringify(exportObject, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `sms_data_${new Date().toISOString().split('T')[0]}.json`;
        link.click();
        this.showToast('✓ Data exported successfully!', 'success');
    }

    printReport() {
        if (this.students.length === 0) {
            this.showToast('No data to print!', 'warning');
            return;
        }

        let printContent = `
            <html>
            <head>
                <title>Student Management Report</title>
                <style>
                    body { 
                        font-family: Arial, sans-serif; 
                        margin: 20px; 
                        background-color: #f5f5f5;
                    }
                    .header {
                        text-align: center;
                        margin-bottom: 30px;
                        border-bottom: 2px solid #000;
                        padding-bottom: 20px;
                    }
                    .header h1 { 
                        margin: 0;
                        color: #0066CC;
                    }
                    .header p {
                        margin: 5px 0;
                        color: #666;
                    }
                    .summary {
                        display: grid;
                        grid-template-columns: repeat(3, 1fr);
                        gap: 20px;
                        margin-bottom: 30px;
                    }
                    .summary-card {
                        background: white;
                        padding: 15px;
                        border-radius: 5px;
                        box-shadow: 0 2px 4px rgba(0,0,0,0.1);
                        text-align: center;
                    }
                    .summary-card h3 {
                        margin: 0 0 10px 0;
                        color: #666;
                        font-size: 14px;
                    }
                    .summary-card .value {
                        font-size: 28px;
                        font-weight: bold;
                        color: #0066CC;
                    }
                    table { 
                        width: 100%; 
                        border-collapse: collapse; 
                        margin-top: 20px;
                        background: white;
                    }
                    th { 
                        background-color: #0066CC;
                        color: white;
                        padding: 12px; 
                        text-align: left;
                        border: 1px solid #ddd;
                    }
                    td { 
                        border: 1px solid #ddd; 
                        padding: 10px;
                    }
                    tr:nth-child(even) {
                        background-color: #f9f9f9;
                    }
                    .footer {
                        margin-top: 30px;
                        text-align: center;
                        color: #666;
                        border-top: 1px solid #ddd;
                        padding-top: 20px;
                        font-size: 12px;
                    }
                </style>
            </head>
            <body>
                <div class="header">
                    <h1>📚 Student Management System</h1>
                    <h2>Official Report</h2>
                    <p>Generated on: ${new Date().toLocaleString()}</p>
                </div>

                <div class="summary">
                    <div class="summary-card">
                        <h3>Total Students</h3>
                        <div class="value">${this.students.length}</div>
                    </div>
                    <div class="summary-card">
                        <h3>Total Departments</h3>
                        <div class="value">${this.departments.length}</div>
                    </div>
                    <div class="summary-card">
                        <h3>Avg per Department</h3>
                        <div class="value">${this.departments.length > 0 ? Math.round(this.students.length / this.departments.length) : 0}</div>
                    </div>
                </div>

                <table>
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>ID</th>
                            <th>Department</th>
                            <th>Year</th>
                            <th>Email</th>
                        </tr>
                    </thead>
                    <tbody>
        `;

        this.students.forEach(student => {
            printContent += `
                <tr>
                    <td>${this.escapeHtml(student.name)}</td>
                    <td>${this.escapeHtml(student.regNumber)}</td>
                    <td>${this.getDepartmentFullName(student.department)}</td>
                    <td>${this.getYearText(student.year)}</td>
                    <td>${this.escapeHtml(student.email)}</td>
                </tr>
            `;
        });

        printContent += `
                    </tbody>
                </table>

                <div class="footer">
                    <p>This is a computer-generated report from the Student Management System.</p>
                    <p>For official use only. Do not distribute without authorization.</p>
                </div>
            </body>
            </html>
        `;

        const printWindow = window.open('', '', 'height=600,width=900');
        printWindow.document.write(printContent);
        printWindow.document.close();
        printWindow.print();

        this.showToast('✓ Report opened for printing!', 'success');
    }

    // ===========================
    // THEME TOGGLE
    // ===========================
    toggleTheme() {
        document.body.classList.toggle('dark-theme');
        const isDark = document.body.classList.contains('dark-theme');
        localStorage.setItem('theme', isDark ? 'dark' : 'light');
        this.updateThemeIcon();
    }

    updateThemeIcon() {
        const isDark = document.body.classList.contains('dark-theme');
        document.querySelector('.theme-icon').textContent = isDark ? '☀️' : '🌙';
    }

    // ===========================
    // LOCAL STORAGE
    // ===========================
    saveData() {
        localStorage.setItem('sms_students', JSON.stringify(this.students));
        localStorage.setItem('sms_departments', JSON.stringify(this.departments));
    }

    loadData() {
        const storedStudents = localStorage.getItem('sms_students');
        const storedDepartments = localStorage.getItem('sms_departments');

        this.students = storedStudents ? JSON.parse(storedStudents) : [];
        this.departments = storedDepartments ? JSON.parse(storedDepartments) : this.getDefaultDepartments();

        // Save default departments if first time
        if (!storedDepartments) {
            this.saveData();
        }
    }

    getDefaultDepartments() {
        return [
            { id: 1, code: 'CSE', name: 'Computer Science Engineering', head: '', createdAt: new Date().toISOString() },
            { id: 2, code: 'ECE', name: 'Electronics & Communication', head: '', createdAt: new Date().toISOString() },
            { id: 3, code: 'ME', name: 'Mechanical Engineering', head: '', createdAt: new Date().toISOString() },
            { id: 4, code: 'CE', name: 'Civil Engineering', head: '', createdAt: new Date().toISOString() }
        ];
    }

    // ===========================
    // UTILITIES
    // ===========================
    showToast(message, type = 'success') {
        const toast = document.getElementById('toast');
        toast.textContent = message;
        toast.className = `toast ${type}`;
        toast.classList.remove('hidden');

        setTimeout(() => {
            toast.classList.add('hidden');
        }, 3500);
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    getDepartmentFullName(code) {
        const dept = this.departments.find(d => d.code === code);
        return dept ? dept.name : code;
    }

    getDepartmentCode(code) {
        return code;
    }

    getYearText(year) {
        const years = {
            '1': '1st Year',
            '2': '2nd Year',
            '3': '3rd Year',
            '4': '4th Year'
        };
        return years[year] || year;
    }
}

// ===========================
// INITIALIZE APPLICATION
// ===========================
let sms;
document.addEventListener('DOMContentLoaded', () => {
    sms = new StudentManagementSystem();
});
