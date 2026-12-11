// SMART HOSPITAL MANAGEMENT SYSTEM
// Browser Local Storage Database

const DB_KEYS = {
    patients: "sh_patients",
    doctors: "sh_doctors",
    appointments: "sh_appointments",
    beds: "sh_beds",
    medicines: "sh_medicines",
    equipment: "sh_equipment"
};

function getData(module) {
    try {
        return JSON.parse(localStorage.getItem(DB_KEYS[module])) || [];
    } catch {
        return [];
    }
}

function saveData(module, data) {
    localStorage.setItem(DB_KEYS[module], JSON.stringify(data));
}

function nextId(module) {
    const data = getData(module);
    return data.length
        ? Math.max(...data.map(item => Number(item.id) || 0)) + 1
        : 1;
}

function showMessage(message, error = false) {
    const el = document.getElementById("message");
    el.textContent = message;
    el.style.color = error ? "#b42318" : "#16804a";

    clearTimeout(showMessage.timer);
    showMessage.timer = setTimeout(() => {
        el.textContent = "";
    }, 3500);
}

function createCell(row, value) {
    const td = document.createElement("td");
    td.textContent = value ?? "—";
    row.appendChild(td);
    return td;
}

function addDeleteButton(row, module, id) {
    const td = document.createElement("td");
    const button = document.createElement("button");

    button.textContent = "Delete";
    button.type = "button";

    button.addEventListener("click", () => {
        if (!confirm("Are you sure you want to delete this record?")) {
            return;
        }

        const updated = getData(module).filter(
            item => Number(item.id) !== Number(id)
        );

        saveData(module, updated);
        renderAll();
        showMessage("Record deleted successfully.");
    });

    td.appendChild(button);
    row.appendChild(td);
}

function makeRow(tableId, values, module, id) {
    const tbody = document.getElementById(tableId);
    const tr = document.createElement("tr");

    values.forEach(value => createCell(tr, value));
    addDeleteButton(tr, module, id);
    tbody.appendChild(tr);
}

// PATIENT MANAGEMENT

function renderPatients(search = "") {
    const tbody = document.getElementById("patientTable");
    tbody.innerHTML = "";

    const patients = getData("patients").filter(p =>
        [p.name, p.mobile, p.problem]
            .join(" ")
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    patients.forEach(p => {
        makeRow("patientTable", [
            p.id, p.name, p.age, p.gender, p.mobile, p.problem
        ], "patients", p.id);
    });
}

// DOCTOR MANAGEMENT

function renderDoctors(search = "") {
    const tbody = document.getElementById("doctorTable");
    tbody.innerHTML = "";

    const doctors = getData("doctors").filter(d =>
        [d.name, d.specialization, d.mobile]
            .join(" ")
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    doctors.forEach(d => {
        makeRow("doctorTable", [
            d.id, d.name, d.specialization,
            d.qualification, d.mobile, d.availability
        ], "doctors", d.id);
    });
}

// APPOINTMENT BOOKING

function updateAppointmentOptions() {
    const patientSelect = document.getElementById("appointmentPatient");
    const doctorSelect = document.getElementById("appointmentDoctor");

    const selectedPatient = patientSelect.value;
    const selectedDoctor = doctorSelect.value;

    patientSelect.innerHTML = '<option value="">Select Patient</option>';
    doctorSelect.innerHTML = '<option value="">Select Doctor</option>';

    getData("patients").forEach(p => {
        const option = document.createElement("option");
        option.value = p.id;
        option.textContent = `${p.name} (ID: ${p.id})`;
        patientSelect.appendChild(option);
    });

    getData("doctors").forEach(d => {
        const option = document.createElement("option");
        option.value = d.id;
        option.textContent = `${d.name} - ${d.specialization}`;
        doctorSelect.appendChild(option);
    });

    patientSelect.value = selectedPatient;
    doctorSelect.value = selectedDoctor;
}

function renderAppointments() {
    const tbody = document.getElementById("appointmentTable");
    tbody.innerHTML = "";

    getData("appointments").forEach(a => {
        const patient = getData("patients").find(
            p => Number(p.id) === Number(a.patientId)
        );

        const doctor = getData("doctors").find(
            d => Number(d.id) === Number(a.doctorId)
        );

        const tr = document.createElement("tr");

        [
            a.id,
            patient ? patient.name : "Patient unavailable",
            doctor ? doctor.name : "Doctor unavailable",
            a.date,
            a.time
        ].forEach(value => createCell(tr, value));

        const statusCell = document.createElement("td");
        const status = document.createElement("select");
        status.className = "status-select";

        ["Booked", "Completed", "Cancelled"].forEach(value => {
            const option = document.createElement("option");
            option.value = value;
            option.textContent = value;
            status.appendChild(option);
        });

        status.value = a.status || "Booked";

        status.addEventListener("change", () => {
            const all = getData("appointments");
            const item = all.find(x => Number(x.id) === Number(a.id));

            if (item) {
                item.status = status.value;
                saveData("appointments", all);
                showMessage("Appointment status updated.");
            }
        });

        statusCell.appendChild(status);
        tr.appendChild(statusCell);

        addDeleteButton(tr, "appointments", a.id);
        tbody.appendChild(tr);
    });
}

// BED MANAGEMENT

function renderBeds() {
    const tbody = document.getElementById("bedTable");
    tbody.innerHTML = "";

    getData("beds").forEach(b => {
        const tr = document.createElement("tr");

        [b.id, b.number, b.ward].forEach(value =>
            createCell(tr, value)
        );

        const statusCell = document.createElement("td");
        const select = document.createElement("select");
        select.className = "status-select";

        ["Available", "Occupied", "Maintenance"].forEach(value => {
            const option = document.createElement("option");
            option.value = value;
            option.textContent = value;
            select.appendChild(option);
        });

        select.value = b.status;

        select.addEventListener("change", () => {
            const all = getData("beds");
            const item = all.find(x => Number(x.id) === Number(b.id));

            if (item) {
                item.status = select.value;
                saveData("beds", all);
                updateDashboard();
                showMessage("Bed status updated.");
            }
        });

        statusCell.appendChild(select);
        tr.appendChild(statusCell);

        addDeleteButton(tr, "beds", b.id);
        tbody.appendChild(tr);
    });
}

// MEDICINE INVENTORY

function renderMedicines() {
    const tbody = document.getElementById("medicineTable");
    tbody.innerHTML = "";

    getData("medicines").forEach(m => {
        makeRow("medicineTable", [
            m.id, m.name, m.quantity, m.expiry || "—", m.supplier || "—"
        ], "medicines", m.id);
    });
}

// MEDICAL EQUIPMENT

function renderEquipment() {
    const tbody = document.getElementById("equipmentTable");
    tbody.innerHTML = "";

    getData("equipment").forEach(e => {
        makeRow("equipmentTable", [
            e.id, e.name, e.quantity, e.condition, e.location || "—"
        ], "equipment", e.id);
    });
}

// DASHBOARD

function updateDashboard() {
    const patients = getData("patients");
    const doctors = getData("doctors");
    const appointments = getData("appointments");
    const beds = getData("beds");
    const medicines = getData("medicines");
    const equipment = getData("equipment");

    document.getElementById("totalPatients").textContent = patients.length;
    document.getElementById("totalDoctors").textContent = doctors.length;
    document.getElementById("totalAppointments").textContent = appointments.length;

    document.getElementById("availableBeds").textContent =
        beds.filter(b => b.status === "Available").length;

    document.getElementById("totalBeds").textContent = beds.length;
    document.getElementById("totalMedicines").textContent = medicines.length;
    document.getElementById("totalEquipment").textContent = equipment.length;
}

// FORM HANDLING

function formValues(form) {
    return Object.fromEntries(new FormData(form).entries());
}

document.getElementById("patientForm").addEventListener("submit", event => {
    event.preventDefault();

    const form = event.target;
    const data = formValues(form);
    const patients = getData("patients");

    patients.push({
        id: nextId("patients"),
        name: data.name.trim(),
        age: Number(data.age),
        gender: data.gender,
        mobile: data.mobile,
        email: data.email,
        problem: data.problem,
        address: data.address
    });

    saveData("patients", patients);
    form.reset();
    renderAll();
    showMessage("Patient added successfully.");
});

document.getElementById("doctorForm").addEventListener("submit", event => {
    event.preventDefault();

    const form = event.target;
    const data = formValues(form);
    const doctors = getData("doctors");

    doctors.push({
        id: nextId("doctors"),
        name: data.name.trim(),
        specialization: data.specialization,
        qualification: data.qualification,
        mobile: data.mobile,
        email: data.email,
        availability: data.availability
    });

    saveData("doctors", doctors);
    form.reset();
    renderAll();
    showMessage("Doctor added successfully.");
});

document.getElementById("appointmentForm").addEventListener("submit", event => {
    event.preventDefault();

    const form = event.target;
    const data = formValues(form);

    if (!getData("patients").some(p => Number(p.id) === Number(data.patientId))) {
        showMessage("Please select a valid patient.", true);
        return;
    }

    if (!getData("doctors").some(d =>
        Number(d.id) === Number(data.doctorId) &&
        d.availability === "Available"
    )) {
        showMessage("Please select an available doctor.", true);
        return;
    }

    const appointments = getData("appointments");

    appointments.push({
        id: nextId("appointments"),
        patientId: Number(data.patientId),
        doctorId: Number(data.doctorId),
        date: data.date,
        time: data.time,
        reason: data.reason,
        status: "Booked"
    });

    saveData("appointments", appointments);
    form.reset();
    renderAll();
    showMessage("Appointment booked successfully.");
});

document.getElementById("bedForm").addEventListener("submit", event => {
    event.preventDefault();

    const form = event.target;
    const data = formValues(form);
    const beds = getData("beds");

    if (beds.some(b =>
        b.number.toLowerCase() === data.number.trim().toLowerCase()
    )) {
        showMessage("This bed number already exists.", true);
        return;
    }

    beds.push({
        id: nextId("beds"),
        number: data.number.trim(),
        ward: data.ward,
        status: data.status
    });

    saveData("beds", beds);
    form.reset();
    renderAll();
    showMessage("Bed added successfully.");
});

document.getElementById("medicineForm").addEventListener("submit", event => {
    event.preventDefault();

    const form = event.target;
    const data = formValues(form);
    const medicines = getData("medicines");

    medicines.push({
        id: nextId("medicines"),
        name: data.name.trim(),
        quantity: Number(data.quantity),
        expiry: data.expiry,
        supplier: data.supplier
    });

    saveData("medicines", medicines);
    form.reset();
    renderAll();
    showMessage("Medicine added successfully.");
});

document.getElementById("equipmentForm").addEventListener("submit", event => {
    event.preventDefault();

    const form = event.target;
    const data = formValues(form);
    const equipment = getData("equipment");

    equipment.push({
        id: nextId("equipment"),
        name: data.name.trim(),
        quantity: Number(data.quantity),
        condition: data.condition,
        location: data.location
    });

    saveData("equipment", equipment);
    form.reset();
    renderAll();
    showMessage("Equipment added successfully.");
});

// SEARCH

document.getElementById("patientSearch").addEventListener("input", event => {
    renderPatients(event.target.value);
});

document.getElementById("doctorSearch").addEventListener("input", event => {
    renderDoctors(event.target.value);
});

// REFRESH ALL MODULES

function renderAll() {
    renderPatients(document.getElementById("patientSearch").value);
    renderDoctors(document.getElementById("doctorSearch").value);
    updateAppointmentOptions();
    renderAppointments();
    renderBeds();
    renderMedicines();
    renderEquipment();
    updateDashboard();
}

// INITIAL LOAD

renderAll();