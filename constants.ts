
import { Nominee, Event, UserRole, User } from './types';

export const THEME = {
  primaryBlue: '#0B2559',
  deepBlue: '#050C1C',
  primaryGold: '#FFB81C',
  accentCyan: '#00D2FF',
  success: '#00C851',
  error: '#ff4444'
};

const DEPARTMENTS = [
  'Sales',
  'Products',
  'Digital Marketing',
  'Infrastructure & DevOps',
  'Database Administration'
] as const;

// ENTERPRISE USER GENERATOR (110+ Users)
export const generateEnterpriseUsers = (): User[] => {
  const users: User[] = [
    {
      id: 'super_vdart',
      name: 'Global Administrator',
      email: 'super@vdart.com',
      role: UserRole.SUPER_ADMIN,
      avatar: 'https://i.pravatar.cc/150?u=super',
      location: 'Alpharetta, GA',
      title: 'Global Systems Head',
      department: 'Infrastructure & DevOps',
      tenureMonths: 48
    }
  ];

  DEPARTMENTS.forEach(dept => {
    // 1 HR Manager per Department
    const deptId = dept.toLowerCase().replace(/\s+/g, '');
    users.push({
      id: `hr_${deptId}`,
      name: `HR Partner - ${dept}`,
      email: `hr.${deptId}@vdart.com`,
      role: UserRole.HR_MANAGER,
      avatar: `https://i.pravatar.cc/150?u=hr${deptId}`,
      location: 'Trichy, India',
      title: 'Human Resources Manager',
      department: dept,
      tenureMonths: 24
    });

    // 1 Manager (Admin role for oversight) per Department
    users.push({
      id: `manager_${deptId}`,
      name: `${dept} Lead`,
      email: `manager.${deptId}@vdart.com`,
      role: UserRole.ADMIN,
      avatar: `https://i.pravatar.cc/150?u=manager${deptId}`,
      location: 'Alpharetta, GA',
      title: 'Director of Operations',
      department: dept,
      tenureMonths: 36
    });

    // 20 Employees per Department
    for (let i = 1; i <= 20; i++) {
      users.push({
        id: `emp_${deptId}_${i}`,
        name: `${dept} Specialist ${i}`,
        email: `emp${i}.${deptId}@vdart.com`,
        role: UserRole.EMPLOYEE,
        avatar: `https://i.pravatar.cc/150?u=emp${deptId}${i}`,
        location: i % 2 === 0 ? 'London, UK' : 'Alpharetta, GA',
        title: `${dept} Associate`,
        department: dept,
        tenureMonths: 6 + (i % 20)
      });
    }
  });

  return users;
};

export const ALL_USERS = generateEnterpriseUsers();

export const MOCK_NOMINEES: Nominee[] = [
  // 1. Top 20 Closures (Employees Only)
  {
    id: 'n1',
    name: "Sarah Jenkins",
    role: "Cloud Specialist",
    type: "Top 20 Closures",
    department: "Infrastructure & DevOps",
    votes: 450,
    image: "https://i.pravatar.cc/150?u=sarah",
    description: "Closed a major multi-cloud migration deal for a Fortune 500 client.",
    nomineeUserId: "emp2.infrastructure&devops@vdart.com"
  },
  {
    id: 'n2',
    name: "James Wilson",
    role: "Sales Associate",
    type: "Top 20 Closures",
    department: "Sales",
    votes: 320,
    image: "https://i.pravatar.cc/150?u=james",
    description: "Consistent high-volume closure rate across Q3.",
    nomineeUserId: "emp1.sales@vdart.com"
  },
  // 2. Top 3 Revenue (Employees Only)
  {
    id: 'n3',
    name: "Priya Sharma",
    role: "Client Partner",
    type: "Top 3 Revenue",
    department: "Digital Marketing",
    votes: 560,
    image: "https://i.pravatar.cc/150?u=priya",
    description: "Generated record-breaking revenue in the APAC digital region.",
    nomineeUserId: "emp5.digitalmarketing@vdart.com"
  },
  {
    id: 'n4',
    name: "Rajesh Kumar",
    role: "Solutions Associate",
    type: "Top 3 Revenue",
    department: "Database Administration",
    votes: 410,
    image: "https://i.pravatar.cc/150?u=rajesh",
    description: "Engineered revenue-generating data scaling solutions.",
    nomineeUserId: "emp5.databaseadministration@vdart.com"
  },
  // 3. Rising Star (Managers with 6-12 months)
  {
    id: 'n5',
    name: "Elena Rodriguez",
    role: "Sales Manager",
    type: "Rising Star",
    department: "Sales",
    votes: 210,
    image: "https://i.pravatar.cc/150?u=elena",
    description: "Demonstrated exceptional leadership in first 8 months of management.",
    nomineeUserId: "manager.sales@vdart.com",
    tenureMonths: 8
  },
  // 4. Star Performer (Managers with 18+ months)
  {
    id: 'n6',
    name: "David Chen",
    role: "DevOps Director",
    type: "Star Performer",
    department: "Infrastructure & DevOps",
    votes: 890,
    image: "https://i.pravatar.cc/150?u=david",
    description: "Mastermind behind our 24-month infrastructure scaling strategy.",
    nomineeUserId: "manager.infrastructure&devops@vdart.com",
    tenureMonths: 24
  },
  // 5. Overall Performer (All Members)
  {
    id: 'n7',
    name: "Marcus Thorne",
    role: "Global Admin",
    type: "Overall Performer",
    department: "Infrastructure & DevOps",
    votes: 1200,
    image: "https://i.pravatar.cc/150?u=marcus",
    description: "Pillar of excellence across all departments and global regions.",
    nomineeUserId: "super@vdart.com"
  },
  {
    id: 'n8',
    name: "Ananya Das",
    role: "Products Lead",
    type: "Overall Performer",
    department: "Products",
    votes: 980,
    image: "https://i.pravatar.cc/150?u=ananya",
    description: "Exceptional cross-functional collaborator and visionary.",
    nomineeUserId: "manager.products@vdart.com"
  }
];

export const MOCK_EVENTS: Event[] = [
  {
    id: 'e1',
    title: 'VDart Tech Summit 2025',
    type: 'Tech',
    status: 'Open',
    date: 'MAR 20',
    image: 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=800&q=80',
    agenda: 'Unveiling the future of Digital Transformation and AI at VDart.'
  },
  {
    id: 'e2',
    title: 'Global Sales Kickoff',
    type: 'Cultural',
    status: 'Upcoming',
    date: 'APR 15',
    image: 'https://images.unsplash.com/photo-1475721027185-404cedc89f54?auto=format&fit=crop&w=800&q=80'
  }
];

export const VOTE_LOCK_KEY = 'VDART_SECURE_VOTES';
export const AUTH_TOKEN_KEY = 'VDART_AUTH_TOKEN';
