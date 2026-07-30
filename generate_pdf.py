import os
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle

pdf_filename = "HealSync_Interview_Prep.pdf"
doc = SimpleDocTemplate(pdf_filename, pagesize=letter,
                        rightMargin=54, leftMargin=54,
                        topMargin=54, bottomMargin=54)

styles = getSampleStyleSheet()

# Create custom styles
title_style = ParagraphStyle(
    'DocTitle',
    parent=styles['Heading1'],
    fontSize=20,
    leading=24,
    textColor=colors.HexColor('#1e1b4b'), # Deep Indigo
    spaceAfter=10
)

subtitle_style = ParagraphStyle(
    'DocSubtitle',
    parent=styles['Normal'],
    fontSize=11,
    leading=15,
    textColor=colors.HexColor('#475569'), # Slate gray
    spaceAfter=25
)

section_heading_style = ParagraphStyle(
    'SectionHeading',
    parent=styles['Heading2'],
    fontSize=13,
    leading=17,
    textColor=colors.HexColor('#0f172a'),
    spaceBefore=12,
    spaceAfter=8,
    keepWithNext=True
)

question_style = ParagraphStyle(
    'Question',
    parent=styles['Normal'],
    fontSize=10.5,
    leading=14,
    fontName='Helvetica-Bold',
    textColor=colors.HexColor('#4f46e5'), # Indigo-600
    spaceBefore=10,
    spaceAfter=5,
    keepWithNext=True
)

answer_style = ParagraphStyle(
    'Answer',
    parent=styles['Normal'],
    fontSize=9.5,
    leading=13.5,
    textColor=colors.HexColor('#334155'),
    spaceAfter=10
)

intro_body_style = ParagraphStyle(
    'IntroBody',
    parent=styles['Normal'],
    fontSize=10,
    leading=14,
    textColor=colors.HexColor('#1e293b'),
    spaceAfter=10
)

quote_style = ParagraphStyle(
    'IntroQuote',
    parent=styles['Normal'],
    fontSize=9.5,
    leading=13.5,
    textColor=colors.HexColor('#1e1b4b'),
    backColor=colors.HexColor('#f1f5f9'),
    borderColor=colors.HexColor('#cbd5e1'),
    borderWidth=1,
    borderPadding=8,
    spaceAfter=15
)

story = []

# Title
story.append(Paragraph("HealSync: Hospital Management Microservices", title_style))
story.append(Paragraph("Interview Preparation Guide (Java 21, Spring Boot, MySQL, React & Tailwind)", subtitle_style))
story.append(Spacer(1, 5))

# Introduction Section
story.append(Paragraph("1. How to Introduce this Project in your Interview", section_heading_style))
story.append(Paragraph(
    "When asked 'Tell me about your project', you can summarize HealSync as follows:", 
    intro_body_style
))

intro_pitch = (
    "\"For my project, I built <b>HealSync</b>, a distributed <b>Hospital Management System</b> using a <b>Spring Boot Microservices architecture</b>.<br/><br/>"
    "The system is split into three core functional services:<br/>"
    "&bull; <b>Patient Service</b>: Manages patient profiles and registrations.<br/>"
    "&bull; <b>Doctor Service</b>: Manages doctor details and specializations.<br/>"
    "&bull; <b>Appointment Service</b>: Handles the scheduling logic.<br/><br/>"
    "To connect these services, I implemented <b>Netflix Eureka</b> for service discovery, and <b>Spring Cloud Gateway</b> as the single entry point. "
    "For communication between services, I used <b>OpenFeign</b> to verify patient and doctor records before booking an appointment. "
    "The frontend is a modern <b>React.js</b> dashboard styled with <b>Tailwind CSS</b>, which communicates with the APIs via the gateway. "
    "Each microservice connects to its own independent <b>MySQL database</b> to maintain database isolation. "
    "This architecture makes the system highly scalable, fault-tolerant, and easy to maintain.\""
)
story.append(Paragraph(intro_pitch, quote_style))
story.append(Spacer(1, 10))

# Active Ports Map
story.append(Paragraph("System Component Port Mapping", section_heading_style))
data = [
    ["Component", "Port", "Tech Stack", "Purpose"],
    ["Eureka Server", "8761", "Netflix Eureka", "Service Discovery Registry"],
    ["API Gateway", "8040", "Spring Cloud Gateway", "Unified Entrance & Routing"],
    ["Patient Service", "8041", "Boot, JPA, MySQL", "Patient Registry CRUD"],
    ["Doctor Service", "8042", "Boot, JPA, MySQL", "Doctor Registry CRUD"],
    ["Appointment Service", "8043", "Boot, Feign, MySQL", "Booking Logic & OpenFeign"],
    ["Web Dashboard UI", "5173", "React, Tailwind v4", "Enhanced Interface UI"]
]
t = Table(data, colWidths=[120, 45, 115, 224])
t.setStyle(TableStyle([
    ('BACKGROUND', (0,0), (-1,0), colors.HexColor('#1e1b4b')),
    ('TEXTCOLOR', (0,0), (-1,0), colors.whitesmoke),
    ('ALIGN', (0,0), (-1,-1), 'LEFT'),
    ('FONTNAME', (0,0), (-1,0), 'Helvetica-Bold'),
    ('FONTSIZE', (0,0), (-1,0), 9),
    ('BOTTOMPADDING', (0,0), (-1,0), 5),
    ('TOPPADDING', (0,0), (-1,0), 5),
    ('BACKGROUND', (0,1), (-1,-1), colors.HexColor('#f8fafc')),
    ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor('#e2e8f0')),
    ('FONTNAME', (0,1), (-1,-1), 'Helvetica'),
    ('FONTSIZE', (0,1), (-1,-1), 8.5),
    ('BOTTOMPADDING', (0,1), (-1,-1), 4),
    ('TOPPADDING', (0,1), (-1,-1), 4),
]))
story.append(t)
story.append(PageBreak())

# Questions Section
story.append(Paragraph("2. Top 15 Interview Questions & Answers", section_heading_style))

questions = [
    ("Q1: What is the overall architecture of this project?",
     "It is a <b>Microservices Architecture</b>. It has a <b>Eureka Server</b> (for service registry), an <b>API Gateway</b> (acting as the front door), three core business microservices (<b>Patient, Doctor, and Appointment</b>), and a <b>React + Tailwind frontend</b>. Each microservice has its own dedicated MySQL database to ensure database isolation and loose coupling."),
    
    ("Q2: What is Netflix Eureka Server and why is it needed?",
     "Eureka Server is a <b>Service Registry</b>. In a microservices system, services start on dynamic ports and locations. Instead of hardcoding URLs, every microservice registers its name and location with Eureka. When service A wants to talk to service B, it asks Eureka for service B's location."),
    
    ("Q3: What is Spring Cloud Gateway and what is its role?",
     "It is the <b>API Gateway</b>. It acts as a single gateway (running on port <code>8040</code>) for the React frontend. It takes incoming requests and routes them to the correct backend microservice (e.g., routing <code>/api/patients/**</code> to <code>patient-service</code>) based on path predicates. It also handles <b>CORS configuration</b> and load balancing."),
    
    ("Q4: How do the microservices communicate with each other?",
     "They use <b>OpenFeign</b>, a declarative HTTP client. For example, when booking an appointment, the <code>appointment-service</code> needs to verify if the patient and doctor exist. It calls the Feign Clients <code>PatientClient</code> and <code>DoctorClient</code>, which look up the instances registered under Eureka and make REST calls behind the scenes."),
    
    ("Q5: What is the difference between @EnableEurekaServer and @EnableDiscoveryClient?",
     "<code>@EnableEurekaServer</code> is used in the <b>Eureka Server</b> project to turn it into a registry server. <code>@EnableDiscoveryClient</code> is used in the <b>microservices</b> (clients) to make them register themselves with the Eureka Server."),
    
    ("Q6: Why did you configure prefer-ip-address: true in your microservices?",
     "By default, Eureka registers services using their system hostname (like <code>Guru.mshome.net</code>). If the local DNS cannot resolve local hostnames (common in local Windows networks), microservices fail to talk to each other with <code>UnknownHostException</code>. Setting <code>prefer-ip-address: true</code> forces services to register using their numeric IP addresses (like <code>192.168.x.x</code>), ensuring seamless routing."),
    
    ("Q7: How does the Appointment Service handle patient or doctor validation using Feign?",
     "When a request to book an appointment arrives, <code>appointment-service</code> executes:<br/>"
     "1. <code>patientClient.getPatientById(patientId)</code><br/>"
     "2. <code>doctorClient.getDoctorById(doctorId)</code><br/>"
     "If either service returns a <code>404 Not Found</code> or throws a <code>FeignException.NotFound</code>, we catch the exception and reject the booking with an error message: <i>\"Patient or Doctor does not exist!\"</i>."),
    
    ("Q8: What is a DTO (Data Transfer Object) and why did you use it?",
     "A DTO is an object used to transfer data between processes. In <code>appointment-service</code>, we created <code>PatientDto</code> and <code>DoctorDto</code>. The appointment service does not own the Patient or Doctor tables, so it doesn't need the database entity classes. It uses DTOs to temporarily hold the data fetched from the Patient and Doctor services via Feign."),
    
    ("Q9: Why did you choose 'Database per Service' instead of a single database?",
     "'Database per Service' is a core microservices pattern. It ensures <b>loose coupling</b>. If all services shared a single database, changes in the Patient table schema could break the Doctor or Appointment services. It also prevents database connection bottlenecks."),
    
    ("Q10: How did you configure CORS in your project?",
     "I configured CORS globally in the <b>API Gateway</b> (<code>application.yml</code>). Because the React frontend runs on port <code>5173</code> and the gateway runs on port <code>8040</code>, web browsers block requests due to cross-origin security. The gateway permits requests from all origins (<code>*</code>) and all HTTP methods (<code>GET</code>, <code>POST</code>, etc.), allowing the frontend to call the APIs."),
    
    ("Q11: What is the role of the @EnableFeignClients annotation?",
     "It is placed on the main class of a microservice (in our case, <code>appointment-service</code>). It tells Spring Boot to scan the classpath for interfaces decorated with <code>@FeignClient</code> and dynamically generate implementation classes for them at runtime."),
    
    ("Q12: What does ddl-auto: update do in your application properties?",
     "It is a Hibernate configuration. When the microservice starts, Hibernate checks the MySQL database. If tables corresponding to our <code>@Entity</code> classes do not exist, Hibernate creates them automatically. If they exist but have schema changes, Hibernate updates them without losing existing data."),
    
    ("Q13: Why did you use Spring Cloud Gateway instead of Zuul?",
     "Netflix Zuul (1.x) is old, blocking, and built on Servlet 2.5, which limits performance under heavy loads. Spring Cloud Gateway is built on Spring 5, Spring Boot 2+, and Project Reactor. It is non-blocking (uses WebFlux and Netty), which makes it much faster and more efficient for routing reactive requests."),
    
    ("Q14: What is constructor injection and why is it preferred over field injection?",
     "In our controllers, we injected repositories via constructor arguments instead of using <code>@Autowired</code> directly on fields. Constructor injection is preferred because:<br/>"
     "1. It makes dependencies explicit.<br/>"
     "2. It allows objects to be immutable (using <code>final</code>).<br/>"
     "3. It makes unit testing easier since you can inject mock dependencies easily without reflection."),
    
    ("Q15: How would you secure this system in a production environment?",
     "For production:<br/>"
     "1. Implement a centralized <b>Auth Service</b> (using JWT tokens).<br/>"
     "2. Configure the <b>API Gateway</b> to validate incoming JWT tokens using a gateway filter.<br/>"
     "3. Allow only authorized requests to pass through to the backend microservices.<br/>"
     "4. Expose the API Gateway to the public internet, but keep the backend services in a private subnet so they cannot be accessed directly.")
]

for q, a in questions:
    story.append(Paragraph(q, question_style))
    story.append(Paragraph(a, answer_style))
    story.append(Spacer(1, 3))

doc.build(story)
print("PDF generated successfully as HealSync_Interview_Prep.pdf")
