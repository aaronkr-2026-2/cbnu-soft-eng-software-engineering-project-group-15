
import React, { useEffect, useState } from 'react';
import { supabase } from './supabaseClient';

const cities = ['Seoul', 'Busan', 'Incheon', 'Daegu', 'Daejeon'];

const departments = [
  'Medicine',
  'Cardiology',
  'Dermatology',
  'Dental',
  'Neurology',
  'Orthopedics',
  'Gynecology',
  'Pediatrics',
  'ENT',
  'Surgery'
];

const doctors = [
  { id: 1, name: 'Dr. Sarah Jenkins', department: 'Medicine', qualification: 'MBBS, MD', experience: '10 years', city: 'Seoul' },
  { id: 2, name: 'Dr. Alan Grant', department: 'Medicine', qualification: 'MBBS, FCPS', experience: '8 years', city: 'Busan' },
  { id: 3, name: 'Dr. Robert Chen', department: 'Cardiology', qualification: 'MBBS, MD, DM', experience: '12 years', city: 'Seoul' },
  { id: 4, name: 'Dr. Emily Watson', department: 'Dermatology', qualification: 'MBBS, MD', experience: '9 years', city: 'Incheon' },
  { id: 5, name: 'Dr. Lisa Ray', department: 'Dental', qualification: 'BDS, MDS', experience: '7 years', city: 'Daegu' },
  { id: 6, name: 'Dr. David Kim', department: 'Neurology', qualification: 'MBBS, MD', experience: '11 years', city: 'Daejeon' },
  { id: 7, name: 'Dr. Maria Gomez', department: 'Orthopedics', qualification: 'MBBS, MS', experience: '10 years', city: 'Busan' },
  { id: 8, name: 'Dr. James Wilson', department: 'Gynecology', qualification: 'MBBS, MS', experience: '13 years', city: 'Seoul' },
  { id: 9, name: 'Dr. Nina Patel', department: 'Pediatrics', qualification: 'MBBS, MD', experience: '8 years', city: 'Incheon' },
  { id: 10, name: 'Dr. Michael Park', department: 'Surgery', qualification: 'MBBS, MS, FACS', experience: '15 years', city: 'Daegu' },
  { id: 11, name: 'Dr. Olivia Brown', department: 'ENT', qualification: 'MBBS, MS', experience: '9 years', city: 'Daejeon' }
];

const timeSlots = [
  '09:00 AM',
  '10:30 AM',
  '02:00 PM',
  '04:30 PM',
  '06:00 PM'
];

function App() {
  const [selectedCity, setSelectedCity] = useState('All Cities');
  const [selectedDept, setSelectedDept] = useState('All Departments');
  const [search, setSearch] = useState('');
  const [selectedDoctor, setSelectedDoctor] = useState(null);

  const [patientName, setPatientName] = useState('');
  const [patientEmail, setPatientEmail] = useState('');
  const [bookingDate, setBookingDate] = useState('');
  const [bookingTime, setBookingTime] = useState('');

  const [bookedSlots, setBookedSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const today = new Date().toLocaleDateString('en-CA');

  const filteredDoctors = doctors.filter((doctor) => {
    const matchesCity =
      selectedCity === 'All Cities' || doctor.city === selectedCity;

    const matchesDept =
      selectedDept === 'All Departments' ||
      doctor.department === selectedDept;

    const matchesSearch =
      doctor.name.toLowerCase().includes(search.toLowerCase()) ||
      doctor.department.toLowerCase().includes(search.toLowerCase());

    return matchesCity && matchesDept && matchesSearch;
  });

  // Load booked appointment slots from Supabase
  useEffect(() => {
    async function loadBookedSlots() {
      if (!selectedDoctor || !bookingDate) {
        setBookedSlots([]);
        return;
      }

      setLoadingSlots(true);

      const { data, error } = await supabase
        .from('appointments')
        .select('doctor_name, appointment_date, appointment_time')
        .eq('doctor_name', selectedDoctor.name)
        .eq('appointment_date', bookingDate);

      if (error) {
        console.error('Could not load booked slots:', error.message);
        setMessage('Unable to load booked appointments. Please check your database settings.');
      } else {
        setBookedSlots(data.map((item) => item.appointment_time));
      }

      setLoadingSlots(false);
    }

    loadBookedSlots();
  }, [selectedDoctor, bookingDate]);

  function chooseDoctor(doctor) {
    setSelectedDoctor(doctor);
    setBookingDate('');
    setBookingTime('');
    setBookedSlots([]);
    setMessage('');

    document.getElementById('booking')?.scrollIntoView({
      behavior: 'smooth'
    });
  }

  async function handleBooking(event) {
    event.preventDefault();
    setMessage('');

    if (!patientName.trim() || !patientEmail.trim()) {
      setMessage('Please enter your name and email.');
      return;
    }

    if (!selectedDoctor || !bookingDate || !bookingTime) {
      setMessage('Please select a doctor, date, and time.');
      return;
    }

    if (bookingDate < today) {
      setMessage('Please select a future date.');
      return;
    }

    if (bookedSlots.includes(bookingTime)) {
      setMessage('This time slot is already booked. Please select another time.');
      return;
    }

    setSaving(true);

    const { error } = await supabase
      .from('appointments')
      .insert([
        {
          patient_name: patientName.trim(),
          patient_email: patientEmail.trim(),
          department: selectedDoctor.department,
          doctor_name: selectedDoctor.name,
          appointment_date: bookingDate,
          appointment_time: bookingTime
        }
      ]);

    setSaving(false);

    if (error) {
      console.error(error);

      if (error.code === '23505') {
        setMessage('Sorry, this time slot has just been booked. Please choose another.');
      } else {
        setMessage('Booking failed. Please check your Supabase settings and try again.');
      }

      return;
    }

    setMessage('Appointment booked successfully! Thank you.');

    setBookedSlots((previous) => [...previous, bookingTime]);
    setPatientName('');
    setPatientEmail('');
    setBookingTime('');
  }

  return (
    <div style={styles.page}>
      {/* Navigation */}
      <nav style={styles.nav}>
        <a href="#home" style={styles.logo}>MediCare+</a>

        <div style={styles.navLinks}>
          <a href="#home">Home</a>
          <a href="#cities">Cities</a>
          <a href="#departments">Departments</a>
          <a href="#doctors">Doctors</a>
          <a href="#booking">Book Appointment</a>
        </div>
      </nav>

      {/* Welcome section */}
      <section id="home" style={styles.hero}>
        <div style={styles.heroContent}>
          <span style={styles.tag}>YOUR HEALTHCARE PARTNER IN KOREA</span>

          <h1>
            Your Health,<br />
            <span style={{ color: '#38bdf8' }}>Our Priority.</span>
          </h1>

          <p>
            Find trusted doctors, explore medical departments, and book
            your appointment easily. Quality healthcare starts here.
          </p>

          <div style={styles.heroButtons}>
            <a href="#doctors" style={styles.primaryButton}>
              Find a Doctor
            </a>
            <a href="#departments" style={styles.secondaryButton}>
              Explore Departments
            </a>
          </div>

          <div style={styles.heroStats}>
            <div><strong>11+</strong><span>Doctors</span></div>
            <div><strong>10</strong><span>Departments</span></div>
            <div><strong>5</strong><span>Popular Cities</span></div>
          </div>
        </div>

        <div style={styles.heroCard}>
          <div style={styles.heroIcon}>✚</div>
          <h2>Book Your Appointment</h2>
          <p>Choose your doctor and find a convenient appointment time.</p>
          <a href="#doctors" style={styles.cardButton}>Get Started →</a>
        </div>
      </section>

      {/* Popular cities */}
      <section id="cities" style={styles.section}>
        <div style={styles.sectionHeading}>
          <span>EXPLORE LOCATIONS</span>
          <h2>Popular Cities in South Korea</h2>
          <p>Find doctors in some of South Korea's major cities.</p>
        </div>

        <div style={styles.cityGrid}>
          {cities.map((city, index) => (
            <button
              key={city}
              onClick={() => {
                setSelectedCity(city);
                document.getElementById('doctors')?.scrollIntoView({
                  behavior: 'smooth'
                });
              }}
              style={{
                ...styles.cityCard,
                borderColor: selectedCity === city ? '#2563eb' : '#e2e8f0'
              }}
            >
              <span style={styles.cityNumber}>0{index + 1}</span>
              <strong>{city}</strong>
              <span style={styles.cityExplore}>Explore doctors →</span>
            </button>
          ))}
        </div>
      </section>

      {/* Departments */}
      <section id="departments" style={styles.sectionAlt}>
        <div style={styles.sectionHeading}>
          <span>OUR SPECIALTIES</span>
          <h2>Medical Departments</h2>
          <p>Select a department to find the right specialist.</p>
        </div>

        <div style={styles.departmentGrid}>
          {departments.map((department) => (
            <button
              key={department}
              style={{
                ...styles.departmentCard,
                background: selectedDept === department ? '#dbeafe' : '#fff'
              }}
              onClick={() => {
                setSelectedDept(
                  selectedDept === department ? 'All Departments' : department
                );
                document.getElementById('doctors')?.scrollIntoView({
                  behavior: 'smooth'
                });
              }}
            >
              <span style={styles.departmentIcon}>✚</span>
              <strong>{department}</strong>
              <span style={styles.cityExplore}>View doctors →</span>
            </button>
          ))}
        </div>
      </section>

      {/* Doctor directory */}
      <section id="doctors" style={styles.section}>
        <div style={styles.sectionHeading}>
          <span>MEET OUR SPECIALISTS</span>
          <h2>Find Your Doctor</h2>
          <p>Choose a doctor based on your location and medical needs.</p>
        </div>

        <div style={styles.filters}>
          <input
            style={styles.searchInput}
            placeholder="Search doctor or department..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            style={styles.select}
            value={selectedCity}
            onChange={(e) => setSelectedCity(e.target.value)}
          >
            <option>All Cities</option>
            {cities.map((city) => <option key={city}>{city}</option>)}
          </select>

          <select
            style={styles.select}
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
          >
            <option>All Departments</option>
            {departments.map((dept) => <option key={dept}>{dept}</option>)}
          </select>
        </div>

        <div style={styles.doctorGrid}>
          {filteredDoctors.map((doctor) => (
            <article key={doctor.id} style={styles.doctorCard}>
              <div style={styles.doctorAvatar}>
                {doctor.name.split(' ').slice(-1)[0][0]}
              </div>

              <span style={styles.doctorDepartment}>{doctor.department}</span>
              <h3>{doctor.name}</h3>
              <p>{doctor.qualification}</p>
              <p>Experience: {doctor.experience}</p>
              <p>📍 {doctor.city}, South Korea</p>

              <button
                style={styles.bookButton}
                onClick={() => chooseDoctor(doctor)}
              >
                Book Appointment
              </button>
            </article>
          ))}
        </div>

        {filteredDoctors.length === 0 && (
          <p style={styles.emptyMessage}>No doctors found. Try another search.</p>
        )}

        <button
          style={styles.resetButton}
          onClick={() => {
            setSelectedCity('All Cities');
            setSelectedDept('All Departments');
            setSearch('');
          }}
        >
          Show All Doctors
        </button>
      </section>

      {/* Appointment booking */}
      <section id="booking" style={styles.bookingSection}>
        <div style={styles.sectionHeading}>
          <span>ONLINE APPOINTMENT</span>
          <h2>Schedule Your Appointment</h2>
          <p>Complete the form to request your appointment.</p>
        </div>

        <div style={styles.bookingCard}>
          {selectedDoctor ? (
            <>
              <div style={styles.selectedDoctor}>
                <div style={styles.doctorAvatar}>+</div>
                <div>
                  <h3>{selectedDoctor.name}</h3>
                  <p>{selectedDoctor.department} · {selectedDoctor.city}</p>
                </div>
              </div>

              <form onSubmit={handleBooking} style={styles.form}>
                <label>Patient Name</label>
                <input
                  style={styles.formInput}
                  type="text"
                  placeholder="Enter your full name"
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  required
                />

                <label>Patient Email</label>
                <input
                  style={styles.formInput}
                  type="email"
                  placeholder="Enter your email"
                  value={patientEmail}
                  onChange={(e) => setPatientEmail(e.target.value)}
                  required
                />

                <label>Appointment Date</label>
                <input
                  style={styles.formInput}
                  type="date"
                  min={today}
                  value={bookingDate}
                  onChange={(e) => {
                    setBookingDate(e.target.value);
                    setBookingTime('');
                    setMessage('');
                  }}
                  required
                />

                <label>Available Time Slots</label>

                {!bookingDate && (
                  <p style={styles.hint}>Please select a date first.</p>
                )}

                {loadingSlots && <p>Checking available times...</p>}

                {bookingDate && !loadingSlots && (
                  <div style={styles.timeGrid}>
                    {timeSlots.map((time) => {
                      const isBooked = bookedSlots.includes(time);
                      const isSelected = bookingTime === time;

                      return (
                        <button
                          key={time}
                          type="button"
                          disabled={isBooked}
                          onClick={() => {
                            setBookingTime(time);
                            setMessage('');
                          }}
                          style={{
                            ...styles.timeButton,
                            ...(isSelected ? styles.timeSelected : {}),
                            ...(isBooked ? styles.timeBooked : {})
                          }}
                        >
                          {time}
                          {isBooked ? ' (Booked)' : ''}
                        </button>
                      );
                    })}
                  </div>
                )}

                {message && (
                  <p style={styles.message}>{message}</p>
                )}

                <button
                  type="submit"
                  disabled={saving || loadingSlots}
                  style={{
                    ...styles.submitButton,
                    opacity: saving ? 0.7 : 1
                  }}
                >
                  {saving ? 'Booking...' : 'Confirm Appointment'}
                </button>
              </form>
            </>
          ) : (
            <div style={styles.noDoctor}>
              <div style={styles.departmentIcon}>✚</div>
              <h3>Select a Doctor First</h3>
              <p>Choose a doctor from the directory to schedule your appointment.</p>
              <a href="#doctors" style={styles.primaryButton}>Find a Doctor</a>
            </div>
          )}
        </div>
      </section>

      {/* How it works */}
      <section style={styles.section}>
        <div style={styles.sectionHeading}>
          <span>SIMPLE AND CONVENIENT</span>
          <h2>How It Works</h2>
        </div>

        <div style={styles.stepsGrid}>
          <div style={styles.stepCard}>
            <strong>01</strong>
            <h3>Find a Doctor</h3>
            <p>Search by city, specialty, or doctor name.</p>
          </div>
          <div style={styles.stepCard}>
            <strong>02</strong>
            <h3>Choose a Time</h3>
            <p>Select an available appointment date and time.</p>
          </div>
          <div style={styles.stepCard}>
            <strong>03</strong>
            <h3>Confirm Booking</h3>
            <p>Submit your information to save your appointment.</p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={styles.footer}>
        <h2>MediCare+</h2>
        <p>Your Health, Our Priority.</p>
        <p>Doctor Appointment Booking System · South Korea</p>
        <p>© 2026 MediCare+. All rights reserved.</p>
      </footer>
    </div>
  );
}

const styles = {
  page: {
    fontFamily: 'Arial, sans-serif',
    color: '#172554',
    margin: 0,
    background: '#ffffff'
  },
  nav: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '20px 7%',
    background: '#ffffff',
    position: 'sticky',
    top: 0,
    zIndex: 10,
    boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
    flexWrap: 'wrap',
    gap: '15px'
  },
  logo: {
    fontSize: '26px',
    fontWeight: 'bold',
    color: '#2563eb',
    textDecoration: 'none'
  },
  navLinks: {
    display: 'flex',
    gap: '20px',
    flexWrap: 'wrap'
  },
  hero: {
    background: 'linear-gradient(120deg, #0f2454, #1d4ed8)',
    color: 'white',
    padding: '90px 8%',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '45px',
    flexWrap: 'wrap'
  },
  heroContent: { flex: '1 1 380px', maxWidth: '650px' },
  tag: {
    color: '#7dd3fc',
    fontSize: '13px',
    fontWeight: 'bold',
    letterSpacing: '2px'
  },
  heroTitle: { fontSize: '55px' },
  heroButtons: {
    display: 'flex',
    gap: '15px',
    flexWrap: 'wrap',
    marginTop: '25px'
  },
  heroCard: {
    background: 'white',
    color: '#172554',
    padding: '35px',
    borderRadius: '18px',
    width: '260px',
    boxShadow: '0 15px 40px rgba(0,0,0,0.2)'
  },
  heroIcon: {
    fontSize: '42px',
    color: '#2563eb'
  },
  heroStats: {
    display: 'flex',
    gap: '35px',
    marginTop: '35px',
    flexWrap: 'wrap'
  },
  section: { padding: '75px 7%' },
  sectionAlt: { padding: '75px 7%', background: '#f1f5f9' },
  sectionHeading: {
    textAlign: 'center',
    marginBottom: '35px'
  },
  primaryButton: {
    background: '#2563eb',
    color: 'white',
    padding: '14px 23px',
    borderRadius: '8px',
    textDecoration: 'none',
    display: 'inline-block',
    border: 'none',
    cursor: 'pointer'
  },
  secondaryButton: {
    color: 'white',
    border: '1px solid white',
    padding: '14px 23px',
    borderRadius: '8px',
    textDecoration: 'none'
  },
  cardButton: {
    display: 'inline-block',
    marginTop: '15px',
    color: '#2563eb',
    textDecoration: 'none',
    fontWeight: 'bold'
  },
  cityGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
    gap: '18px'
  },
  cityCard: {
    background: 'white',
    border: '1px solid #e2e8f0',
    borderRadius: '12px',
    padding: '25px',
    textAlign: 'left',
    cursor: 'pointer',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px'
  },
  cityNumber: { color: '#2563eb', fontWeight: 'bold' },
  cityExplore: { color: '#2563eb', fontSize: '13px' },
  departmentGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
    gap: '16px'
  },
  departmentCard: {
    border: '1px solid #e2e8f0',
    borderRadius: '12px',
    padding: '22px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: '12px',
    cursor: 'pointer'
  },
  departmentIcon: {
    color: '#2563eb',
    fontSize: '30px',
    fontWeight: 'bold'
  },
  filters: {
    display: 'flex',
    gap: '12px',
    marginBottom: '30px',
    flexWrap: 'wrap'
  },
  searchInput: {
    flex: '2 1 220px',
    padding: '13px',
    border: '1px solid #cbd5e1',
    borderRadius: '8px'
  },
  select: {
    flex: '1 1 170px',
    padding: '13px',
    border: '1px solid #cbd5e1',
    borderRadius: '8px',
    background: 'white'
  },
  doctorGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
    gap: '20px'
  },
  doctorCard: {
    padding: '25px',
    border: '1px solid #e2e8f0',
    borderRadius: '14px',
    background: 'white',
    boxShadow: '0 5px 18px rgba(0,0,0,0.04)'
  },
  doctorAvatar: {
    background: '#dbeafe',
    color: '#1d4ed8',
    width: '52px',
    height: '52px',
    borderRadius: '50%',
    display: 'grid',
    placeItems: 'center',
    fontSize: '23px',
    fontWeight: 'bold',
    marginBottom: '15px'
  },
  doctorDepartment: {
    color: '#2563eb',
    fontSize: '12px',
    fontWeight: 'bold'
  },
  bookButton: {
    background: '#2563eb',
    color: 'white',
    border: 'none',
    borderRadius: '7px',
    padding: '12px',
    width: '100%',
    cursor: 'pointer',
    marginTop: '12px'
  },
  resetButton: {
    display: 'block',
    margin: '30px auto 0',
    padding: '12px 22px',
    background: 'white',
    border: '1px solid #2563eb',
    color: '#2563eb',
    borderRadius: '8px',
    cursor: 'pointer'
  },
  emptyMessage: { textAlign: 'center', padding: '25px' },
  bookingSection: { background: '#eff6ff', padding: '75px 7%' },
  bookingCard: {
    maxWidth: '650px',
    margin: 'auto',
    padding: '35px',
    background: 'white',
    borderRadius: '16px',
    boxShadow: '0 8px 30px rgba(0,0,0,0.07)'
  },
  selectedDoctor: {
    display: 'flex',
    alignItems: 'center',
    gap: '15px',
    borderBottom: '1px solid #e2e8f0',
    paddingBottom: '20px',
    marginBottom: '25px'
  },
  form: { display: 'flex', flexDirection: 'column', gap: '12px' },
  formInput: {
    padding: '13px',
    border: '1px solid #cbd5e1',
    borderRadius: '8px',
    marginBottom: '12px',
    fontSize: '15px'
  },
  timeGrid: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '10px',
    margin: '8px 0 18px'
  },
  timeButton: {
    padding: '11px',
    border: '1px solid #2563eb',
    background: 'white',
    color: '#1d4ed8',
    borderRadius: '7px',
    cursor: 'pointer'
  },
  timeSelected: { background: '#2563eb', color: 'white' },
  timeBooked: {
    background: '#e2e8f0',
    color: '#64748b',
    borderColor: '#cbd5e1',
    cursor: 'not-allowed',
    textDecoration: 'line-through'
  },
  submitButton: {
    padding: '15px',
    background: '#15803d',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '16px',
    cursor: 'pointer',
    marginTop: '12px'
  },
  message: {
    padding: '12px',
    background: '#eff6ff',
    borderRadius: '8px',
    color: '#1e40af'
  },
  hint: { color: '#64748b', fontSize: '14px' },
  noDoctor: { textAlign: 'center', padding: '25px' },
  stepsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '20px'
  },
  stepCard: {
    padding: '25px',
    background: '#f8fafc',
    borderRadius: '12px'
  },
  footer: {
    background: '#0f2454',
    color: 'white',
    textAlign: 'center',
    padding: '40px 20px'
  }
};

export default App;
