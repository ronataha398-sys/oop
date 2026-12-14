
 // 1. Enums

enum Department {
  Engineering,
  HR,
  Sales,
  Operations
}

enum EmployeeType {
  FullTime = "FULL_TIME",
  PartTime = "PART_TIME",
  Contractor = "CONTRACTOR"
}

// 2. Interfaces

interface Entity {
  readonly id: number;
}

interface Payable {
  calculatePay(): number;
}

interface Printable {
  toReport(): string;
}

// 3. Employee Data Types

type EmployeeData =
  | {
      type: EmployeeType.FullTime;
      id: number;
      name: string;
      department: Department;
      monthlySalary: number;
      bonus: number;
    }
  | {
      type: EmployeeType.PartTime;
      id: number;
      name: string;
      department: Department;
      hoursWorked: number;
      hourlyRate: number;
    }
  | {
      type: EmployeeType.Contractor;
      id: number;
      name: string;
      department: Department;
      projectFee: number;
    };

// 4. Abstract Employee Class

abstract class Employee implements Entity, Payable, Printable {
  abstract readonly type: EmployeeType;

  constructor(
    public readonly id: number,
    public name: string,
    public department: Department
  ) {}

  abstract calculatePay(): number;

  toReport(): string {
    return `${this.id} | ${this.name} | ${Department[this.department]} | ${this.calculatePay().toLocaleString("en-US", { minimumFractionDigits: 2 })} EGP`;
  }

  static create(data: EmployeeData): Employee {
    switch (data.type) {
      case EmployeeType.FullTime:
        return new FullTimeEmployee(
          data.id,
          data.name,
          data.department,
          data.monthlySalary,
          data.bonus
        );

      case EmployeeType.PartTime:
        return new PartTimeEmployee(
          data.id,
          data.name,
          data.department,
          data.hoursWorked,
          data.hourlyRate
        );

      case EmployeeType.Contractor:
        return new Contractor(
          data.id,
          data.name,
          data.department,
          data.projectFee
        );
    }
  }
}

// 5. FullTimeEmployee Class

class FullTimeEmployee extends Employee {
  readonly type = EmployeeType.FullTime;

  constructor(
    id: number,
    name: string,
    department: Department,
    private monthlySalary: number,
    private bonus: number
  ) {
    super(id, name, department);
  }

  calculatePay(): number {
    return (this.monthlySalary + this.bonus) * 0.9;
  }
}

// 6. PartTimeEmployee Class

class PartTimeEmployee extends Employee {
  readonly type = EmployeeType.PartTime;

  constructor(
    id: number,
    name: string,
    department: Department,
    private hoursWorked: number,
    private hourlyRate: number
  ) {
    super(id, name, department);
  }

  calculatePay(): number {
    const regularHours = Math.min(this.hoursWorked, 120);
    const extraHours = Math.max(this.hoursWorked - 120, 0);

    return (
      regularHours * this.hourlyRate +
      extraHours * this.hourlyRate * 1.5
    );
  }
}

// 7. Contractor Class

class Contractor extends Employee {
  readonly type = EmployeeType.Contractor;

  constructor(
    id: number,
    name: string,
    department: Department,
    private projectFee: number
  ) {
    super(id, name, department);
  }

  calculatePay(): number {
    return this.projectFee;
  }

  override toReport(): string {
    return `${super.toReport()} (external)`;
  }
}

// 8. Generic Repository Class

class Repository<T extends Entity> {
  private items: T[] = [];

  add(item: T): void {
    this.items.push(item);
  }

  remove(id: number): void {
    this.items = this.items.filter(item => item.id !== id);
  }

  getAll(): T[] {
    return [...this.items];
  }

  filter(predicate: (item: T) => boolean): T[] {
    return this.items.filter(predicate);
  }

  find(id: number): T | undefined;

  find(predicate: (item: T) => boolean): T | undefined;

  find(
    search: number | ((item: T) => boolean)
  ): T | undefined {
    if (typeof search === "number") {
      return this.items.find(item => item.id === search);
    }

    return this.items.find(search);
  }
}

// 9. Payroll Class

class Payroll {
  constructor(
    private repository: Repository<Employee>
  ) {}

  totalPayroll(): number {
    return this.repository
      .getAll()
      .reduce((total, employee) => {
        return total + employee.calculatePay();
      }, 0);
  }

  payrollByDepartment(): Map<Department, number> {
    const result = new Map<Department, number>();

    for (const employee of this.repository.getAll()) {
      const current = result.get(employee.department) ?? 0;

      result.set(
        employee.department,
        current + employee.calculatePay()
      );
    }

    return result;
  }

  highestPaid(): Employee {
    const employees = this.repository.getAll();

    if (employees.length === 0) {
      throw new Error("No employees found");
    }

    return employees.reduce((highest, employee) => {
      return employee.calculatePay() > highest.calculatePay()
        ? employee
        : highest;
    });
  }
}

// 10. Main Program

const employeeRepository = new Repository<Employee>();

const employeeData: EmployeeData[] = [
  {
    type: EmployeeType.FullTime,
    id: 1,
    name: "Mona",
    department: Department.Engineering,
    monthlySalary: 28000,
    bonus: 2000
  },
  {
    type: EmployeeType.PartTime,
    id: 2,
    name: "Karim",
    department: Department.Sales,
    hoursWorked: 100,
    hourlyRate: 93
  },
  {
    type: EmployeeType.Contractor,
    id: 3,
    name: "Youssef",
    department: Department.Engineering,
    projectFee: 40000
  },
  {
    type: EmployeeType.FullTime,
    id: 4,
    name: "Sara",
    department: Department.HR,
    monthlySalary: 18000,
    bonus: 2000
  },
  {
    type: EmployeeType.PartTime,
    id: 5,
    name: "Omar",
    department: Department.Operations,
    hoursWorked: 130,
    hourlyRate: 100
  },
  {
    type: EmployeeType.Contractor,
    id: 6,
    name: "Ali",
    department: Department.Sales,
    projectFee: 12000
  }
];

// Create employees and add them to repository

for (const data of employeeData) {
  employeeRepository.add(Employee.create(data));
}

// Display employee reports

console.log("EMPLOYEE REPORTS");

for (const employee of employeeRepository.getAll()) {
  console.log(employee.toReport());
}

// Create Payroll

const payroll = new Payroll(employeeRepository);

// Total payroll

console.log(
  "\nTotal payroll:",
  payroll.totalPayroll().toLocaleString("en-US", {
    minimumFractionDigits: 2
  }),
  "EGP"
);

// Payroll by department

console.log("\nPAYROLL BY DEPARTMENT");

for (const [department, amount] of payroll.payrollByDepartment()) {
  console.log(
    `${Department[department]}: ${amount.toLocaleString("en-US")} EGP`
  );
}

// Highest paid employee

const highest = payroll.highestPaid();

console.log(
  "\nHighest paid:",
  `${highest.name} (${highest.calculatePay().toLocaleString("en-US")} EGP)`
);

// Test Repository find methods

console.log("\nFIND EMPLOYEE");

console.log("Find by ID:", employeeRepository.find(1)?.name);

console.log(
  "Find by name:",
  employeeRepository.find(employee => employee.name === "Mona")?.name
);
