import { Category } from './types';

export const CATEGORIES: Category[] = [
  {
    id: 'cloud',
    name: 'Cloud',
    icon: 'Cloud',
    certifications: [
      {
        id: 'aws-sa-pro',
        name: 'AWS Certified Solutions Architect – Professional',
        provider: 'Amazon Web Services',
        level: 'Advanced',
        description: 'Validate your ability to design, deploy, and evaluate complex applications on AWS.',
        questions: [
          {
            id: 'q1',
            text: 'Which AWS service provides a highly available and scalable Domain Name System (DNS) web service?',
            options: ['CloudFront', 'Route 53', 'Direct Connect', 'VPC'],
            correctAnswer: 1,
            explanation: 'Amazon Route 53 is a highly available and scalable cloud Domain Name System (DNS) web service.'
          }
        ]
      },
      {
        id: 'aws-sa-assoc',
        name: 'AWS Certified Solutions Architect – Associate',
        provider: 'Amazon Web Services',
        level: 'Intermediate',
        description: 'Demonstrate your knowledge of how to design and deploy secure and robust applications on AWS technologies.',
        questions: [
          {
            id: 'q1',
            text: 'Which AWS service is used for data warehousing?',
            options: ['RDS', 'DynamoDB', 'Redshift', 'ElastiCache'],
            correctAnswer: 2,
            explanation: 'Amazon Redshift is a fast, fully managed data warehouse that makes it simple and cost-effective to analyze all your data.'
          }
        ]
      },
      {
        id: 'aws-cp',
        name: 'AWS Certified Cloud Practitioner',
        provider: 'Amazon Web Services',
        level: 'Beginner',
        description: 'Foundational knowledge of AWS Cloud platform.',
        questions: [
          {
            id: 'q1',
            text: 'Which AWS service is used for scalable object storage?',
            options: ['EC2', 'S3', 'RDS', 'Lambda'],
            correctAnswer: 1,
            explanation: 'Amazon S3 (Simple Storage Service) is an object storage service that offers industry-leading scalability, data availability, security, and performance.'
          }
        ]
      },
      {
        id: 'az-900',
        name: 'AZ-900: Azure Fundamentals',
        provider: 'Microsoft',
        level: 'Beginner',
        description: 'Foundational level knowledge of cloud services and how those services are provided with Microsoft Azure.',
        questions: [
          {
            id: 'q1',
            text: 'Which Azure service provides a managed relational database?',
            options: ['Azure SQL Database', 'Azure Cosmos DB', 'Azure Blob Storage', 'Azure Functions'],
            correctAnswer: 0,
            explanation: 'Azure SQL Database is a fully managed relational database with auto-scaling and high availability.'
          }
        ]
      },
      {
        id: 'az-104',
        name: 'AZ-104: Azure Administrator Associate',
        provider: 'Microsoft',
        level: 'Intermediate',
        description: 'Implement, manage, and monitor identity, governance, storage, compute, and virtual networks in a cloud environment.',
        questions: [
          {
            id: 'q1',
            text: 'Which Azure service is used to manage and secure identities?',
            options: ['Azure Active Directory', 'Azure Policy', 'Azure Monitor', 'Azure Backup'],
            correctAnswer: 0,
            explanation: 'Azure Active Directory (Azure AD) is Microsoft’s cloud-based identity and access management service.'
          }
        ]
      },
      {
        id: 'az-400',
        name: 'DevOps Engineer Expert (AZ-400)',
        provider: 'Microsoft',
        level: 'Advanced',
        description: 'Combine people, process, and technologies to continuously deliver valuable products and services.',
        questions: [
          {
            id: 'q1',
            text: 'Which tool is used for continuous integration and continuous delivery in Azure?',
            options: ['Azure DevOps', 'Azure Boards', 'Azure Repos', 'Azure Test Plans'],
            correctAnswer: 0,
            explanation: 'Azure DevOps provides developer services for support teams to plan work, collaborate on code development, and build and deploy applications.'
          }
        ]
      },
      {
        id: 'gcp-ace',
        name: 'Associate Cloud Engineer',
        provider: 'Google Cloud',
        level: 'Intermediate',
        description: 'Deploy applications, monitor operations, and manage enterprise solutions on Google Cloud.',
        questions: [
          {
            id: 'q1',
            text: 'Which Google Cloud service is used for container orchestration?',
            options: ['Compute Engine', 'Google Kubernetes Engine (GKE)', 'App Engine', 'Cloud Functions'],
            correctAnswer: 1,
            explanation: 'Google Kubernetes Engine (GKE) is a managed, production-ready environment for deploying containerized applications.'
          }
        ]
      },
      {
        id: 'gcp-devops',
        name: 'Professional Cloud DevOps Engineer',
        provider: 'Google Cloud',
        level: 'Advanced',
        description: 'Responsible for efficient development operations that can balance service reliability and delivery speed.',
        questions: [
          {
            id: 'q1',
            text: 'What is the primary goal of Site Reliability Engineering (SRE)?',
            options: ['Maximize feature velocity', 'Balance service reliability and delivery speed', 'Minimize infrastructure costs', 'Automate all manual tasks'],
            correctAnswer: 1,
            explanation: 'SRE is a discipline that incorporates aspects of software engineering and applies them to infrastructure and operations problems.'
          }
        ]
      },
      {
        id: 'gcp-developer',
        name: 'Professional Cloud Developer',
        provider: 'Google Cloud',
        level: 'Advanced',
        description: 'Builds scalable and highly available applications using Google-recommended practices and tools.',
        questions: [
          {
            id: 'q1',
            text: 'Which Google Cloud service is best for running stateless containers in a serverless way?',
            options: ['Cloud Run', 'Compute Engine', 'App Engine Standard', 'Cloud Functions'],
            correctAnswer: 0,
            explanation: 'Cloud Run is a managed compute platform that enables you to run stateless containers that are automatable via HTTP requests.'
          }
        ]
      }
    ]
  },
  {
    id: 'security',
    name: 'Security',
    icon: 'Shield',
    certifications: [
      {
        id: 'sec-plus',
        name: 'CompTIA Security+',
        provider: 'CompTIA',
        level: 'Intermediate',
        description: 'Global certification that validates the baseline skills necessary to perform core security functions.',
        questions: [
          {
            id: 'q1',
            text: 'Which of the following is a type of social engineering attack?',
            options: ['Phishing', 'DDoS', 'SQL Injection', 'Buffer Overflow'],
            correctAnswer: 0,
            explanation: 'Phishing is a social engineering attack where the attacker masquerades as a trusted entity to steal sensitive information.'
          }
        ]
      },
      {
        id: 'cissp',
        name: 'Certified Information Systems Security Professional (CISSP)',
        provider: 'ISC2',
        level: 'Advanced',
        description: 'Elite certification for experienced security professionals.',
        questions: [
          {
            id: 'q1',
            text: 'What does the "C" in CIA triad stand for?',
            options: ['Consistency', 'Confidentiality', 'Control', 'Compliance'],
            correctAnswer: 1,
            explanation: 'The CIA triad stands for Confidentiality, Integrity, and Availability.'
          }
        ]
      }
    ]
  },
  {
    id: 'it-ops',
    name: 'IT Ops',
    icon: 'Settings',
    certifications: [
      {
        id: 'a-plus',
        name: 'CompTIA A+',
        provider: 'CompTIA',
        level: 'Beginner',
        description: 'The industry standard for establishing a career in IT.',
        questions: [
          {
            id: 'q1',
            text: 'Which component is known as the "brain" of the computer?',
            options: ['RAM', 'Hard Drive', 'CPU', 'Motherboard'],
            correctAnswer: 2,
            explanation: 'The CPU (Central Processing Unit) performs most of the processing inside a computer.'
          }
        ]
      }
    ]
  },
  {
    id: 'project-mgmt',
    name: 'Project Management',
    icon: 'Briefcase',
    certifications: [
      {
        id: 'pmp',
        name: 'Project Management Professional (PMP)',
        provider: 'PMI',
        level: 'Advanced',
        description: 'The world\'s leading project management certification.',
        questions: [
          {
            id: 'q1',
            text: 'What does the Critical Path Method (CPM) help determine?',
            options: ['Project budget', 'Shortest possible project duration', 'Team morale', 'Stakeholder satisfaction'],
            correctAnswer: 1,
            explanation: 'CPM is used to identify the sequence of stages determining the minimum time needed for an operation.'
          }
        ]
      }
    ]
  },
  {
    id: 'data',
    name: 'Data',
    icon: 'BarChart',
    certifications: [
      {
        id: 'data-plus',
        name: 'CompTIA Data+',
        provider: 'CompTIA',
        level: 'Beginner',
        description: 'Early-career data analytics certification.',
        questions: [
          {
            id: 'q1',
            text: 'Which type of chart is best for showing trends over time?',
            options: ['Pie Chart', 'Bar Chart', 'Line Chart', 'Scatter Plot'],
            correctAnswer: 2,
            explanation: 'Line charts are ideal for visualizing data points over a continuous time interval.'
          }
        ]
      }
    ]
  },
  {
    id: 'devops',
    name: 'DevOps',
    icon: 'Infinity',
    certifications: [
      {
        id: 'docker',
        name: 'Docker Certified Associate',
        provider: 'Docker',
        level: 'Intermediate',
        description: 'Validate your skills as a Docker professional.',
        questions: [
          {
            id: 'q1',
            text: 'What is a Docker image?',
            options: ['A running instance of a container', 'A read-only template used to create containers', 'A network configuration', 'A storage volume'],
            correctAnswer: 1,
            explanation: 'A Docker image is a read-only template that contains a set of instructions for creating a container.'
          }
        ]
      },
      {
        id: 'kubernetes',
        name: 'Certified Kubernetes Administrator (CKA)',
        provider: 'CNCF',
        level: 'Advanced',
        description: 'Demonstrate your ability to design, build, and manage Kubernetes clusters.',
        questions: [
          {
            id: 'q1',
            text: 'What is a Pod in Kubernetes?',
            options: ['A single container', 'The smallest deployable unit in Kubernetes', 'A load balancer', 'A storage class'],
            correctAnswer: 1,
            explanation: 'A Pod is the smallest and simplest unit in the Kubernetes object model that you create or deploy.'
          }
        ]
      },
      {
        id: 'github',
        name: 'GitHub Actions Certification',
        provider: 'GitHub',
        level: 'Intermediate',
        description: 'Master CI/CD workflows with GitHub Actions.',
        questions: [
          {
            id: 'q1',
            text: 'What is a GitHub Action?',
            options: ['A repository', 'A custom application for your GitHub repository that helps you automate your software development workflows', 'A pull request', 'A branch'],
            correctAnswer: 1,
            explanation: 'GitHub Actions are custom applications that help you automate your software development workflows.'
          }
        ]
      },
      {
        id: 'terraform',
        name: 'HashiCorp Certified: Terraform Associate',
        provider: 'HashiCorp',
        level: 'Intermediate',
        description: 'Validate your Infrastructure as Code (IaC) skills with Terraform.',
        questions: [
          {
            id: 'q1',
            text: 'What is the primary purpose of Terraform?',
            options: ['Configuration management', 'Infrastructure as Code', 'Application monitoring', 'Database management'],
            correctAnswer: 1,
            explanation: 'Terraform is an open-source infrastructure as code software tool that provides a consistent CLI workflow to manage hundreds of cloud services.'
          }
        ]
      },
      {
        id: 'ansible',
        name: 'Red Hat Certified Specialist in Ansible Automation',
        provider: 'Red Hat',
        level: 'Advanced',
        description: 'Automate IT tasks with Ansible.',
        questions: [
          {
            id: 'q1',
            text: 'What is an Ansible Playbook?',
            options: ['A list of servers', 'A YAML file that defines the tasks to be executed on a set of hosts', 'A shell script', 'A database schema'],
            correctAnswer: 1,
            explanation: 'An Ansible Playbook is a YAML file that defines a series of tasks to be executed on a set of hosts.'
          }
        ]
      },
      {
        id: 'maven',
        name: 'Apache Maven Professional',
        provider: 'Apache',
        level: 'Intermediate',
        description: 'Master project management and comprehension tool.',
        questions: [
          {
            id: 'q1',
            text: 'What is the default build lifecycle in Maven?',
            options: ['clean', 'site', 'default', 'compile'],
            correctAnswer: 2,
            explanation: 'Maven has three built-in build lifecycles: default, clean, and site.'
          }
        ]
      },
      {
        id: 'jenkins',
        name: 'Certified Jenkins Engineer',
        provider: 'CloudBees',
        level: 'Advanced',
        description: 'Demonstrate your knowledge of Jenkins and CI/CD best practices.',
        questions: [
          {
            id: 'q1',
            text: 'What is a Jenkins Pipeline?',
            options: ['A single job', 'A suite of plugins that supports implementing and integrating continuous delivery pipelines into Jenkins', 'A version control system', 'A build server'],
            correctAnswer: 1,
            explanation: 'Jenkins Pipeline is a suite of plugins which supports implementing and integrating continuous delivery pipelines into Jenkins.'
          }
        ]
      }
    ]
  },
  {
    id: 'software-dev',
    name: 'Software Development',
    icon: 'Code',
    certifications: [
      {
        id: 'java-se',
        name: 'Oracle Certified Professional: Java SE Developer',
        provider: 'Oracle',
        level: 'Intermediate',
        description: 'Demonstrates proficiency in Java programming.',
        questions: [
          {
            id: 'q1',
            text: 'Which keyword is used to inherit a class in Java?',
            options: ['implements', 'extends', 'inherits', 'using'],
            correctAnswer: 1,
            explanation: 'The "extends" keyword is used to create a subclass of another class.'
          }
        ]
      }
    ]
  }
];
