import React, { useState, useEffect } from 'react';
import { 
  Users, 
  UserRound, 
  CalendarCheck2, 
  Plus, 
  Trash2, 
  Edit2, 
  X, 
  Activity,
  CheckCircle,
  Clock,
  AlertCircle
} from 'lucide-react';

const API_BASE = 'http://localhost:8040/api';

export default function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  // Modal States
  const [patientModal, setPatientModal] = useState({ open: false, mode: 'add', data: null });
  const [doctorModal, setDoctorModal] = useState({ open: false, mode: 'add', data: null });
  const [appointmentModal, setAppointmentModal] = useState({ open: false });

  // Form Fields
  const [patientForm, setPatientForm] = useState({ name: '', age: '', gender: 'Male', contactNumber: '' });
  const [doctorForm, setDoctorForm] = useState({ name: '', specialization: '', contactNumber: '' });
  const [appointmentForm, setAppointmentForm] = useState({ patientId: '', doctorId: '', appointmentDate: '' });

  // Fetch Data
  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [resPatients, resDoctors, resAppointments] = await Promise.all([
        fetch(`${API_BASE}/patients`),
        fetch(`${API_BASE}/doctors`),
        fetch(`${API_BASE}/appointments`)
      ]);

      if (!resPatients.ok || !resDoctors.ok || !resAppointments.ok) {
        throw new Error('Failed to fetch data from API Gateway. Ensure all backend microservices are running.');
      }

      const [dataPatients, dataDoctors, dataAppointments] = await Promise.all([
        resPatients.json(),
        resDoctors.json(),
        resAppointments.json()
      ]);

      setPatients(dataPatients);
      setDoctors(dataDoctors);
      setAppointments(dataAppointments);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Show status notification
  const triggerNotification = (msg, type = 'success') => {
    if (type === 'success') {
      setSuccessMsg(msg);
      setTimeout(() => setSuccessMsg(null), 4000);
    } else {
      setError(msg);
      setTimeout(() => setError(null), 4000);
    }
  };

  // CRUD: Patient
  const handlePatientSubmit = async (e) => {
    e.preventDefault();
    try {
      const url = patientModal.mode === 'add' 
        ? `${API_BASE}/patients` 
        : `${API_BASE}/patients/${patientModal.data.id}`;
      const method = patientModal.mode === 'add' ? 'POST' : 'PUT';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patientForm)
      });

      if (!response.ok) throw new Error('Failed to save patient');

      triggerNotification(
        patientModal.mode === 'add' ? 'Patient added successfully!' : 'Patient updated successfully!'
      );
      setPatientModal({ open: false, mode: 'add', data: null });
      setPatientForm({ name: '', age: '', gender: 'Male', contactNumber: '' });
      fetchData();
    } catch (err) {
      triggerNotification(err.message, 'error');
    }
  };

  const handleEditPatient = (patient) => {
    setPatientForm({
      name: patient.name,
      age: patient.age,
      gender: patient.gender,
      contactNumber: patient.contactNumber
    });
    setPatientModal({ open: true, mode: 'edit', data: patient });
  };

  const handleDeletePatient = async (id) => {
    if (!confirm('Are you sure you want to delete this patient?')) return;
    try {
      const res = await fetch(`${API_BASE}/patients/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete patient');
      triggerNotification('Patient deleted successfully!');
      fetchData();
    } catch (err) {
      triggerNotification(err.message, 'error');
    }
  };

  // CRUD: Doctor
  const handleDoctorSubmit = async (e) => {
    e.preventDefault();
    try {
      const url = doctorModal.mode === 'add' 
        ? `${API_BASE}/doctors` 
        : `${API_BASE}/doctors/${doctorModal.data.id}`;
      const method = doctorModal.mode === 'add' ? 'POST' : 'PUT';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(doctorForm)
      });

      if (!response.ok) throw new Error('Failed to save doctor');

      triggerNotification(
        doctorModal.mode === 'add' ? 'Doctor added successfully!' : 'Doctor updated successfully!'
      );
      setDoctorModal({ open: false, mode: 'add', data: null });
      setDoctorForm({ name: '', specialization: '', contactNumber: '' });
      fetchData();
    } catch (err) {
      triggerNotification(err.message, 'error');
    }
  };

  const handleEditDoctor = (doctor) => {
    setDoctorForm({
      name: doctor.name,
      specialization: doctor.specialization,
      contactNumber: doctor.contactNumber
    });
    setDoctorModal({ open: true, mode: 'edit', data: doctor });
  };

  const handleDeleteDoctor = async (id) => {
    if (!confirm('Are you sure you want to delete this doctor?')) return;
    try {
      const res = await fetch(`${API_BASE}/doctors/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete doctor');
      triggerNotification('Doctor deleted successfully!');
      fetchData();
    } catch (err) {
      triggerNotification(err.message, 'error');
    }
  };

  // CRUD: Appointment Booking
  const handleBookAppointment = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(`${API_BASE}/appointments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: parseInt(appointmentForm.patientId),
          doctorId: parseInt(appointmentForm.doctorId),
          appointmentDate: appointmentForm.appointmentDate
        })
      });

      const message = await response.text();
      if (!response.ok) throw new Error(message || 'Failed to book appointment');

      triggerNotification('Appointment booked successfully!');
      setAppointmentModal({ open: false });
      setAppointmentForm({ patientId: '', doctorId: '', appointmentDate: '' });
      fetchData();
    } catch (err) {
      triggerNotification(err.message, 'error');
    }
  };

  const handleCancelAppointment = async (id) => {
    if (!confirm('Are you sure you want to cancel this appointment?')) return;
    try {
      const res = await fetch(`${API_BASE}/appointments/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to cancel appointment');
      triggerNotification('Appointment cancelled successfully!');
      fetchData();
    } catch (err) {
      triggerNotification(err.message, 'error');
    }
  };

  const getPatientName = (id) => {
    const patient = patients.find(p => p.id === id);
    return patient ? patient.name : `Patient ID: ${id}`;
  };

  const getDoctorName = (id) => {
    const doctor = doctors.find(d => d.id === id);
    return doctor ? `Dr. ${doctor.name}` : `Doctor ID: ${id}`;
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-slate-100 flex flex-col border-r border-slate-800">
        <div className="h-16 flex items-center gap-3 px-6 border-b border-slate-800">
          <Activity className="h-7 w-7 text-indigo-400 animate-pulse" />
          <span className="font-bold text-lg tracking-wider text-slate-50">HEALSYNC</span>
        </div>
        <nav className="flex-1 py-6 px-4 space-y-1">
          <button 
            onClick={() => setActiveTab('overview')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium text-sm transition-all duration-200 ${
              activeTab === 'overview' ? 'bg-indigo-600 text-white shadow-md shadow-indigo-900/30' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
            }`}
          >
            <Activity className="h-5 w-5" />
            Overview Dashboard
          </button>
          <button 
            onClick={() => setActiveTab('patients')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium text-sm transition-all duration-200 ${
              activeTab === 'patients' ? 'bg-indigo-600 text-white shadow-md shadow-indigo-900/30' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
            }`}
          >
            <Users className="h-5 w-5" />
            Manage Patients
          </button>
          <button 
            onClick={() => setActiveTab('doctors')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium text-sm transition-all duration-200 ${
              activeTab === 'doctors' ? 'bg-indigo-600 text-white shadow-md shadow-indigo-900/30' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
            }`}
          >
            <UserRound className="h-5 w-5" />
            Manage Doctors
          </button>
          <button 
            onClick={() => setActiveTab('appointments')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium text-sm transition-all duration-200 ${
              activeTab === 'appointments' ? 'bg-indigo-600 text-white shadow-md shadow-indigo-900/30' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
            }`}
          >
            <CalendarCheck2 className="h-5 w-5" />
            Appointments
          </button>
        </nav>
        <div className="p-4 border-t border-slate-800 text-center text-xs text-slate-500">
          Hospital Microservices HMS &bull; v1.0
        </div>
      </aside>

      {/* Main Area */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Header */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 sticky top-0 z-10">
          <h1 className="text-xl font-semibold capitalize text-slate-800">
            {activeTab === 'overview' ? 'Overview' : activeTab}
          </h1>
          <div className="flex items-center gap-4">
            <button 
              onClick={fetchData} 
              className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-600 px-3 py-1.5 rounded-md font-medium transition"
            >
              Refresh Data
            </button>
            <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-500 ring-4 ring-emerald-50"></span>
            <span className="text-xs font-semibold text-slate-600">Gateway Port: 8040</span>
          </div>
        </header>

        {/* Content Container */}
        <div className="p-8 max-w-7xl w-full mx-auto space-y-6">
          {/* Notifications */}
          {successMsg && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-lg flex items-center gap-3 animate-fade-in shadow-sm">
              <CheckCircle className="h-5 w-5 text-emerald-500" />
              <p className="text-sm font-medium">{successMsg}</p>
            </div>
          )}

          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-800 p-4 rounded-lg flex items-center gap-3 shadow-sm">
              <AlertCircle className="h-5 w-5 text-rose-500" />
              <p className="text-sm font-medium">{error}</p>
            </div>
          )}

          {loading && !patients.length && (
            <div className="flex items-center justify-center p-12 text-slate-500">
              <span className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mr-3"></span>
              Loading hospital system data...
            </div>
          )}

          {/* Tab 1: Overview */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between hover:shadow-md transition">
                  <div>
                    <span className="text-sm text-slate-500 font-medium">Total Registered Patients</span>
                    <h3 className="text-3xl font-bold mt-1 text-slate-800">{patients.length}</h3>
                  </div>
                  <div className="h-12 w-12 bg-indigo-50 rounded-lg flex items-center justify-center text-indigo-600">
                    <Users className="h-6 w-6" />
                  </div>
                </div>

                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between hover:shadow-md transition">
                  <div>
                    <span className="text-sm text-slate-500 font-medium">Active Doctors</span>
                    <h3 className="text-3xl font-bold mt-1 text-slate-800">{doctors.length}</h3>
                  </div>
                  <div className="h-12 w-12 bg-cyan-50 rounded-lg flex items-center justify-center text-cyan-600">
                    <UserRound className="h-6 w-6" />
                  </div>
                </div>

                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between hover:shadow-md transition">
                  <div>
                    <span className="text-sm text-slate-500 font-medium">Booked Appointments</span>
                    <h3 className="text-3xl font-bold mt-1 text-slate-800">
                      {appointments.filter(a => a.status === 'BOOKED').length}
                    </h3>
                  </div>
                  <div className="h-12 w-12 bg-emerald-50 rounded-lg flex items-center justify-center text-emerald-600">
                    <CalendarCheck2 className="h-6 w-6" />
                  </div>
                </div>
              </div>

              {/* Main Panels */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Recent Appointments */}
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm lg:col-span-2 flex flex-col">
                  <div className="p-5 border-b border-slate-100 flex items-center justify-between">
                    <h2 className="font-semibold text-slate-800">Recent Appointments</h2>
                    <button 
                      onClick={() => setAppointmentModal({ open: true })}
                      className="text-xs text-indigo-600 hover:text-indigo-800 font-semibold flex items-center gap-1"
                    >
                      <Plus className="h-4 w-4" /> Book Appointment
                    </button>
                  </div>
                  <div className="flex-1 overflow-x-auto">
                    {appointments.length === 0 ? (
                      <div className="p-8 text-center text-slate-400">No appointments recorded yet.</div>
                    ) : (
                      <table className="w-full text-left text-sm border-collapse">
                        <thead>
                          <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-semibold">
                            <th className="p-4">Patient</th>
                            <th className="p-4">Doctor</th>
                            <th className="p-4">Date</th>
                            <th className="p-4 text-center">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {appointments.slice(-5).reverse().map((apt) => (
                            <tr key={apt.id} className="hover:bg-slate-50/50">
                              <td className="p-4 font-medium text-slate-700">{getPatientName(apt.patientId)}</td>
                              <td className="p-4 text-slate-600">{getDoctorName(apt.doctorId)}</td>
                              <td className="p-4 text-slate-500">{apt.appointmentDate}</td>
                              <td className="p-4 text-center">
                                <span className={`inline-flex px-2.5 py-1 text-xs font-semibold rounded-full ${
                                  apt.status === 'BOOKED' ? 'bg-indigo-50 text-indigo-700' : 'bg-slate-150 text-slate-500 bg-slate-100'
                                }`}>
                                  {apt.status}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                </div>

                {/* Operations & Control */}
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col space-y-4 justify-between">
                  <div>
                    <h2 className="font-semibold text-slate-800 border-b border-slate-100 pb-3">Quick Actions</h2>
                    <div className="mt-4 space-y-3">
                      <button 
                        onClick={() => setPatientModal({ open: true, mode: 'add', data: null })}
                        className="w-full py-2.5 px-4 bg-indigo-550 border border-indigo-200 text-indigo-600 font-semibold rounded-lg text-sm hover:bg-indigo-50 transition text-left flex items-center justify-between"
                      >
                        Add New Patient
                        <Plus className="h-4 w-4" />
                      </button>
                      <button 
                        onClick={() => setDoctorModal({ open: true, mode: 'add', data: null })}
                        className="w-full py-2.5 px-4 bg-slate-50 border border-slate-200 text-slate-700 font-semibold rounded-lg text-sm hover:bg-slate-100 transition text-left flex items-center justify-between"
                      >
                        Add New Doctor
                        <Plus className="h-4 w-4" />
                      </button>
                      <button 
                        onClick={() => setAppointmentModal({ open: true })}
                        className="w-full py-2.5 px-4 bg-indigo-600 text-white font-semibold rounded-lg text-sm hover:bg-indigo-700 transition text-left flex items-center justify-between shadow-sm"
                      >
                        Book Appointment
                        <CalendarCheck2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="p-4 bg-slate-50 rounded-lg border border-slate-150 text-slate-600 text-xs leading-relaxed space-y-2">
                    <p className="font-bold text-slate-700">Microservice Ports:</p>
                    <ul className="space-y-1 list-disc pl-4">
                      <li>Eureka Server: <span className="font-mono">8761</span></li>
                      <li>API Gateway: <span className="font-mono">8040</span></li>
                      <li>Patient Service: <span className="font-mono">8041</span></li>
                      <li>Doctor Service: <span className="font-mono">8042</span></li>
                      <li>Appointment Service: <span className="font-mono">8043</span></li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Tab 2: Patients */}
          {activeTab === 'patients' && (
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col">
              <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                <h2 className="font-semibold text-slate-800">Patients Registry</h2>
                <button 
                  onClick={() => setPatientModal({ open: true, mode: 'add', data: null })}
                  className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-semibold text-sm hover:bg-indigo-700 flex items-center gap-2 transition shadow-sm"
                >
                  <Plus className="h-4 w-4" /> Add Patient
                </button>
              </div>
              <div className="overflow-x-auto">
                {patients.length === 0 ? (
                  <div className="p-12 text-center text-slate-400">No patients registered. Add a patient to get started.</div>
                ) : (
                  <table className="w-full text-left text-sm border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-semibold">
                        <th className="p-4 pl-6">ID</th>
                        <th className="p-4">Name</th>
                        <th className="p-4 text-center">Age</th>
                        <th className="p-4">Gender</th>
                        <th className="p-4">Contact Number</th>
                        <th className="p-4 text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {patients.map((p) => (
                        <tr key={p.id} className="hover:bg-slate-50/50">
                          <td className="p-4 pl-6 font-semibold text-slate-500">#{p.id}</td>
                          <td className="p-4 font-semibold text-slate-800">{p.name}</td>
                          <td className="p-4 text-center text-slate-600">{p.age}</td>
                          <td className="p-4 text-slate-600">{p.gender}</td>
                          <td className="p-4 text-slate-500">{p.contactNumber}</td>
                          <td className="p-4 text-center">
                            <div className="flex justify-center items-center gap-2">
                              <button 
                                onClick={() => handleEditPatient(p)}
                                className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded transition"
                              >
                                <Edit2 className="h-4.5 w-4.5" />
                              </button>
                              <button 
                                onClick={() => handleDeletePatient(p.id)}
                                className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition"
                              >
                                <Trash2 className="h-4.5 w-4.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}

          {/* Tab 3: Doctors */}
          {activeTab === 'doctors' && (
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col">
              <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                <h2 className="font-semibold text-slate-800">Doctors Registry</h2>
                <button 
                  onClick={() => setDoctorModal({ open: true, mode: 'add', data: null })}
                  className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-semibold text-sm hover:bg-indigo-700 flex items-center gap-2 transition shadow-sm"
                >
                  <Plus className="h-4 w-4" /> Add Doctor
                </button>
              </div>
              <div className="overflow-x-auto">
                {doctors.length === 0 ? (
                  <div className="p-12 text-center text-slate-400">No doctors registered. Add a doctor to get started.</div>
                ) : (
                  <table className="w-full text-left text-sm border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-semibold">
                        <th className="p-4 pl-6">ID</th>
                        <th className="p-4">Name</th>
                        <th className="p-4">Specialization</th>
                        <th className="p-4">Contact Number</th>
                        <th className="p-4 text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {doctors.map((d) => (
                        <tr key={d.id} className="hover:bg-slate-50/50">
                          <td className="p-4 pl-6 font-semibold text-slate-500">#{d.id}</td>
                          <td className="p-4 font-semibold text-slate-800">Dr. {d.name}</td>
                          <td className="p-4">
                            <span className="inline-flex px-2.5 py-1 text-xs font-semibold rounded bg-cyan-50 text-cyan-700">
                              {d.specialization}
                            </span>
                          </td>
                          <td className="p-4 text-slate-500">{d.contactNumber}</td>
                          <td className="p-4 text-center">
                            <div className="flex justify-center items-center gap-2">
                              <button 
                                onClick={() => handleEditDoctor(d)}
                                className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded transition"
                              >
                                <Edit2 className="h-4.5 w-4.5" />
                              </button>
                              <button 
                                onClick={() => handleDeleteDoctor(d.id)}
                                className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition"
                              >
                                <Trash2 className="h-4.5 w-4.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}

          {/* Tab 4: Appointments */}
          {activeTab === 'appointments' && (
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col">
              <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                <h2 className="font-semibold text-slate-800">All Scheduled Appointments</h2>
                <button 
                  onClick={() => setAppointmentModal({ open: true })}
                  className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-semibold text-sm hover:bg-indigo-700 flex items-center gap-2 transition shadow-sm"
                >
                  <Plus className="h-4 w-4" /> Book Appointment
                </button>
              </div>
              <div className="overflow-x-auto">
                {appointments.length === 0 ? (
                  <div className="p-12 text-center text-slate-400">No appointments scheduled. Book one to start.</div>
                ) : (
                  <table className="w-full text-left text-sm border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-semibold">
                        <th className="p-4 pl-6">Appointment ID</th>
                        <th className="p-4">Patient Name</th>
                        <th className="p-4">Doctor Name</th>
                        <th className="p-4">Appointment Date</th>
                        <th className="p-4 text-center">Status</th>
                        <th className="p-4 text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {appointments.map((apt) => (
                        <tr key={apt.id} className="hover:bg-slate-50/50">
                          <td className="p-4 pl-6 font-semibold text-slate-500">#{apt.id}</td>
                          <td className="p-4 font-semibold text-slate-800">{getPatientName(apt.patientId)}</td>
                          <td className="p-4 text-slate-700">{getDoctorName(apt.doctorId)}</td>
                          <td className="p-4 text-slate-500">{apt.appointmentDate}</td>
                          <td className="p-4 text-center">
                            <span className={`inline-flex px-2.5 py-1 text-xs font-semibold rounded-full ${
                              apt.status === 'BOOKED' ? 'bg-indigo-50 text-indigo-700' : 'bg-slate-100 text-slate-500'
                            }`}>
                              {apt.status}
                            </span>
                          </td>
                          <td className="p-4 text-center">
                            {apt.status === 'BOOKED' && (
                              <button 
                                onClick={() => handleCancelAppointment(apt.id)}
                                className="text-xs text-rose-600 hover:text-rose-800 font-semibold px-2 py-1 hover:bg-rose-50 rounded transition"
                              >
                                Cancel Appointment
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Patient Add/Edit Modal */}
      {patientModal.open && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden border border-slate-200">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
              <h3 className="font-bold text-slate-800">
                {patientModal.mode === 'add' ? 'Register New Patient' : 'Edit Patient Information'}
              </h3>
              <button 
                onClick={() => {
                  setPatientModal({ open: false, mode: 'add', data: null });
                  setPatientForm({ name: '', age: '', gender: 'Male', contactNumber: '' });
                }}
                className="text-slate-400 hover:text-slate-600 transition"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handlePatientSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Full Name</label>
                <input 
                  type="text" 
                  required
                  value={patientForm.name}
                  onChange={(e) => setPatientForm({ ...patientForm, name: e.target.value })}
                  placeholder="e.g. John Doe"
                  className="w-full border border-slate-350 px-3 py-2 rounded-lg text-sm focus:outline-indigo-500 bg-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Age</label>
                  <input 
                    type="number" 
                    required
                    value={patientForm.age}
                    onChange={(e) => setPatientForm({ ...patientForm, age: e.target.value })}
                    placeholder="e.g. 30"
                    className="w-full border border-slate-350 px-3 py-2 rounded-lg text-sm focus:outline-indigo-500 bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Gender</label>
                  <select 
                    value={patientForm.gender}
                    onChange={(e) => setPatientForm({ ...patientForm, gender: e.target.value })}
                    className="w-full border border-slate-350 px-3 py-2 rounded-lg text-sm focus:outline-indigo-500 bg-white"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Contact Number</label>
                <input 
                  type="text" 
                  required
                  value={patientForm.contactNumber}
                  onChange={(e) => setPatientForm({ ...patientForm, contactNumber: e.target.value })}
                  placeholder="e.g. +91 9876543210"
                  className="w-full border border-slate-350 px-3 py-2 rounded-lg text-sm focus:outline-indigo-500 bg-white"
                />
              </div>
              <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                <button 
                  type="button" 
                  onClick={() => {
                    setPatientModal({ open: false, mode: 'add', data: null });
                    setPatientForm({ name: '', age: '', gender: 'Male', contactNumber: '' });
                  }}
                  className="px-4 py-2 border border-slate-200 rounded-lg text-sm font-semibold text-slate-600 hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-semibold hover:bg-indigo-700 transition"
                >
                  {patientModal.mode === 'add' ? 'Register Patient' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Doctor Add/Edit Modal */}
      {doctorModal.open && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden border border-slate-200">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
              <h3 className="font-bold text-slate-800">
                {doctorModal.mode === 'add' ? 'Add New Doctor' : 'Edit Doctor Information'}
              </h3>
              <button 
                onClick={() => {
                  setDoctorModal({ open: false, mode: 'add', data: null });
                  setDoctorForm({ name: '', specialization: '', contactNumber: '' });
                }}
                className="text-slate-400 hover:text-slate-600 transition"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleDoctorSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Doctor Name</label>
                <div className="flex gap-2">
                  <span className="border border-slate-350 bg-slate-100 px-3 py-2 rounded-lg text-sm text-slate-500 font-semibold select-none flex items-center">Dr.</span>
                  <input 
                    type="text" 
                    required
                    value={doctorForm.name}
                    onChange={(e) => setDoctorForm({ ...doctorForm, name: e.target.value })}
                    placeholder="John Watson"
                    className="flex-1 border border-slate-350 px-3 py-2 rounded-lg text-sm focus:outline-indigo-500 bg-white"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Specialization</label>
                <input 
                  type="text" 
                  required
                  value={doctorForm.specialization}
                  onChange={(e) => setDoctorForm({ ...doctorForm, specialization: e.target.value })}
                  placeholder="e.g. Cardiology, Pediatrics, General"
                  className="w-full border border-slate-350 px-3 py-2 rounded-lg text-sm focus:outline-indigo-500 bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Contact Number</label>
                <input 
                  type="text" 
                  required
                  value={doctorForm.contactNumber}
                  onChange={(e) => setDoctorForm({ ...doctorForm, contactNumber: e.target.value })}
                  placeholder="e.g. +91 9988776655"
                  className="w-full border border-slate-350 px-3 py-2 rounded-lg text-sm focus:outline-indigo-500 bg-white"
                />
              </div>
              <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                <button 
                  type="button" 
                  onClick={() => {
                    setDoctorModal({ open: false, mode: 'add', data: null });
                    setDoctorForm({ name: '', specialization: '', contactNumber: '' });
                  }}
                  className="px-4 py-2 border border-slate-200 rounded-lg text-sm font-semibold text-slate-600 hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-semibold hover:bg-indigo-700 transition"
                >
                  {doctorModal.mode === 'add' ? 'Add Doctor' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Book Appointment Modal */}
      {appointmentModal.open && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden border border-slate-200">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
              <h3 className="font-bold text-slate-800">Book Patient Appointment</h3>
              <button 
                onClick={() => {
                  setAppointmentModal({ open: false });
                  setAppointmentForm({ patientId: '', doctorId: '', appointmentDate: '' });
                }}
                className="text-slate-400 hover:text-slate-600 transition"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleBookAppointment} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Select Patient</label>
                <select 
                  required
                  value={appointmentForm.patientId}
                  onChange={(e) => setAppointmentForm({ ...appointmentForm, patientId: e.target.value })}
                  className="w-full border border-slate-350 px-3 py-2 rounded-lg text-sm focus:outline-indigo-500 bg-white"
                >
                  <option value="">-- Choose Patient --</option>
                  {patients.map(p => (
                    <option key={p.id} value={p.id}>{p.name} (Age: {p.age})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Select Doctor</label>
                <select 
                  required
                  value={appointmentForm.doctorId}
                  onChange={(e) => setAppointmentForm({ ...appointmentForm, doctorId: e.target.value })}
                  className="w-full border border-slate-350 px-3 py-2 rounded-lg text-sm focus:outline-indigo-500 bg-white"
                >
                  <option value="">-- Choose Doctor --</option>
                  {doctors.map(d => (
                    <option key={d.id} value={d.id}>Dr. {d.name} ({d.specialization})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Appointment Date</label>
                <input 
                  type="date" 
                  required
                  value={appointmentForm.appointmentDate}
                  onChange={(e) => setAppointmentForm({ ...appointmentForm, appointmentDate: e.target.value })}
                  className="w-full border border-slate-350 px-3 py-2 rounded-lg text-sm focus:outline-indigo-500 bg-white"
                />
              </div>
              <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                <button 
                  type="button" 
                  onClick={() => {
                    setAppointmentModal({ open: false });
                    setAppointmentForm({ patientId: '', doctorId: '', appointmentDate: '' });
                  }}
                  className="px-4 py-2 border border-slate-200 rounded-lg text-sm font-semibold text-slate-600 hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-semibold hover:bg-indigo-700 transition"
                >
                  Book Appointment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
