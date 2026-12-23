const list = (s) => s.split(', ');
export const tracks = {
  'B.Tech CSE': Object.fromEntries([
    'Engineering Mathematics I, Engineering Physics, Programming in C, Basic Electrical Engineering, Communication Skills',
    'Engineering Mathematics II, Engineering Chemistry, Data Structures, Basic Electronics, Engineering Graphics',
    'Discrete Mathematics, Digital Logic, Object Oriented Programming, Computer Organization',
    'Design and Analysis of Algorithms, Operating Systems, DBMS, Theory of Computation, Probability and Statistics',
    'Computer Networks, Software Engineering, Compiler Design, Web Technology',
    'Artificial Intelligence, Machine Learning, Information Security, Distributed Systems',
    'Cloud Computing, Big Data Analytics, Deep Learning, Internet of Things',
    'Natural Language Processing, Blockchain, DevOps, Professional Ethics',
  ].map((s, i) => [`Semester ${i + 1}`, list(s)])),
  School: {
    'Class 9': list('Mathematics, Science, Social Science, English, Hindi'),
    'Class 10': list('Mathematics, Science, Social Science, English, Hindi'),
    'Class 11': list('Physics, Chemistry, Mathematics, Biology, Computer Science, Accountancy, Economics, English'),
    'Class 12': list('Physics, Chemistry, Mathematics, Biology, Computer Science, Accountancy, Economics, English'),
  },
  JEE: { 'Core subjects': list('Physics, Chemistry, Mathematics') },
  NEET: { 'Core subjects': list('Physics, Chemistry, Botany, Zoology') },
  GATE: { 'CSE paper': list('General Aptitude, Engineering Mathematics, Digital Logic, Computer Organization, Programming and Data Structures, Algorithms, Theory of Computation, Compiler Design, Operating Systems, Databases, Computer Networks') },
};
