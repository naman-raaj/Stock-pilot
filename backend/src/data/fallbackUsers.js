// Offline demo users. Used only when the DummyJSON API cannot be reached.
// Every account logs in with: <username> / <username>pass  (for example emilys / emilyspass)

const people = [
  ['emilys', 'Emily', 'Johnson', 'female', 28, 'admin', 'Engineering', 'Dooley, Kozey and Cronin', 'Sales Manager', 'Phoenix', 'United States', 'Stanford University'],
  ['michaelw', 'Michael', 'Williams', 'male', 35, 'moderator', 'Marketing', 'Hoeger LLC', 'Marketing Lead', 'Houston', 'United States', 'Rice University'],
  ['sophiab', 'Sophia', 'Brown', 'female', 31, 'user', 'Support', 'Brightline Retail', 'Support Specialist', 'Seattle', 'United States', 'University of Washington'],
  ['jamesd', 'James', 'Davis', 'male', 42, 'user', 'Operations', 'Northwind Traders', 'Operations Manager', 'Denver', 'United States', 'Colorado State University'],
  ['emmaj', 'Emma', 'Jones', 'female', 26, 'user', 'Design', 'Pixel and Pine', 'Product Designer', 'Austin', 'United States', 'University of Texas'],
  ['oliviaw', 'Olivia', 'Wilson', 'female', 38, 'moderator', 'Finance', 'Summit Holdings', 'Finance Analyst', 'Boston', 'United States', 'Boston University'],
  ['alexanderj', 'Alexander', 'Jones', 'male', 33, 'user', 'Engineering', 'Cloudcraft Labs', 'Backend Developer', 'Portland', 'United States', 'Oregon State University'],
  ['avam', 'Ava', 'Miller', 'female', 29, 'user', 'Sales', 'Harbor and Co', 'Account Executive', 'Chicago', 'United States', 'Northwestern University'],
  ['ethanm', 'Ethan', 'Martinez', 'male', 45, 'user', 'Logistics', 'Metro Freight', 'Warehouse Supervisor', 'Dallas', 'United States', 'Texas A&M University'],
  ['isabellad', 'Isabella', 'Anderson', 'female', 36, 'user', 'Human Resources', 'Evergreen Group', 'HR Partner', 'Atlanta', 'United States', 'Emory University'],
  ['liamg', 'Liam', 'Garcia', 'male', 27, 'user', 'Engineering', 'Bluepeak Systems', 'Frontend Developer', 'San Diego', 'United States', 'UC San Diego'],
  ['miat', 'Mia', 'Taylor', 'female', 32, 'user', 'Product', 'Lumen Works', 'Product Manager', 'Miami', 'United States', 'University of Miami'],
];

const fallbackUsers = people.map(
  ([username, firstName, lastName, gender, age, role, department, companyName, title, city, country, university], index) => ({
    id: 9001 + index, // high ids so they never clash with real DummyJSON user ids
    firstName,
    lastName,
    age,
    gender,
    email: `${username}@example.com`,
    phone: `+1 555-01${String(index + 10).padStart(2, '0')}`,
    username,
    password: `${username}pass`,
    image: '',
    role,
    university,
    company: { department, name: companyName, title },
    address: { address: `${100 + index * 7} Market Street`, city, state: '', country },
  })
);

module.exports = { fallbackUsers };
