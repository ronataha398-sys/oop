
// 1. Custom Error Classes

class InsufficientFundsError extends Error {
  constructor(
    public amount: number,
    public available: number
  ) {
    super(
      `InsufficientFunds: needed ${amount.toLocaleString()}, available ${available.toLocaleString()}`
    );
    this.name = "InsufficientFundsError";
  }
}

class InvalidAmountError extends Error {
  constructor() {
    super("Amount must be greater than zero");
    this.name = "InvalidAmountError";
  }
}

// 2. Base Class: BankAccount

class BankAccount {
  readonly accountNumber: string;

  protected balance: number;
  public owner: string;

  #pin: string;

  private transactions: string[] = [];

  private static nextAccountNumber = 1001;

  constructor(owner: string, initialBalance: number, pin: string) {
    this.accountNumber = `EG-${BankAccount.nextAccountNumber++}`;
    this.owner = owner;
    this.balance = initialBalance;
    this.#pin = pin;
  }

  verifyPin(pin: string): boolean {
    return this.#pin === pin;
  }

  get history(): readonly string[] {
    return [...this.transactions];
  }

  getBalance(): number {
    return this.balance;
  }

  protected log(message: string): void {
    this.transactions.push(message);
  }

  deposit(amount: number): void {
    if (amount <= 0) {
      throw new InvalidAmountError();
    }

    this.balance += amount;
    this.log(`Deposited ${amount} EGP`);
  }

  withdraw(amount: number, pin: string): void {
    if (amount <= 0) {
      throw new InvalidAmountError();
    }

    if (!this.verifyPin(pin)) {
      throw new Error("Incorrect PIN");
    }

    if (amount > this.balance) {
      throw new InsufficientFundsError(amount, this.balance);
    }

    this.balance -= amount;
    this.log(`Withdrew ${amount} EGP`);
  }
}

// 3. SavingsAccount Class

class SavingsAccount extends BankAccount {
  private withdrawalsThisMonth = 0;

  constructor(
    owner: string,
    initialBalance: number,
    pin: string,
    public interestRate: number
  ) {
    super(owner, initialBalance, pin);
  }

  addMonthlyInterest(): number {
    const interest = (this.balance * this.interestRate) / 12;

    this.balance += interest;
    this.log(`Monthly interest: ${interest} EGP`);

    return interest;
  }

  override withdraw(amount: number, pin: string): void {
    if (this.withdrawalsThisMonth >= 3) {
      throw new Error("Maximum 3 withdrawals per month");
    }

    super.withdraw(amount, pin);

    this.withdrawalsThisMonth++;
  }
}

// 4. CurrentAccount Class

class CurrentAccount extends BankAccount {
  constructor(
    owner: string,
    initialBalance: number,
    pin: string,
    public overdraftLimit: number
  ) {
    super(owner, initialBalance, pin);
  }

  override withdraw(amount: number, pin: string): void {
    if (amount <= 0) {
      throw new InvalidAmountError();
    }

    if (!this.verifyPin(pin)) {
      throw new Error("Incorrect PIN");
    }

    const available = this.balance + this.overdraftLimit;

    if (amount > available) {
      throw new InsufficientFundsError(amount, available);
    }

    this.balance -= amount;
    this.log(`Withdrew ${amount} EGP`);
  }
}

// 5. Bank Class

class Bank {
  private accounts: BankAccount[] = [];

  openAccount(account: BankAccount): void {
    this.accounts.push(account);
  }

  transfer(
    fromNo: string,
    toNo: string,
    amount: number,
    pin: string
  ): void {
    const from = this.accounts.find(
      account => account.accountNumber === fromNo
    );

    const to = this.accounts.find(
      account => account.accountNumber === toNo
    );

    if (!from || !to) {
      throw new Error("Account not found");
    }

    from.withdraw(amount, pin);
    to.deposit(amount);
  }

  getTotalDeposits(): number {
    return this.accounts.reduce(
      (total, account) => total + account.getBalance(),
      0
    );
  }
}

// 6. Main Program

const bank = new Bank();

const sara = new SavingsAccount("Sara", 10000, "1234", 0.12);

const omar = new CurrentAccount("Omar", 2000, "5678", 5000);

bank.openAccount(sara);
bank.openAccount(omar);

console.log(
  `Opened ${sara.accountNumber} for Sara (Savings, 10,000 EGP)`
);

console.log(
  `Opened ${omar.accountNumber} for Omar (Current, 2,000 EGP, overdraft 5,000)`
);

// Transfer money
try {
  bank.transfer(
    sara.accountNumber,
    omar.accountNumber,
    1500,
    "1234"
  );

  console.log(
    `Transfer 1,500 EGP ${sara.accountNumber} -> ${omar.accountNumber}: done`
  );
} catch (error) {
  if (error instanceof InsufficientFundsError) {
    console.log(error.message);
  } else if (error instanceof InvalidAmountError) {
    console.log(error.message);
  } else if (error instanceof Error) {
    console.log(error.message);
  }
}

// Omar withdraws 6,000 EGP
try {
  omar.withdraw(6000, "5678");

  console.log(
    `Omar withdrew 6,000 EGP -> balance ${omar.getBalance().toLocaleString()} EGP`
  );
} catch (error) {
  if (error instanceof InsufficientFundsError) {
    console.log(error.message);
  } else if (error instanceof InvalidAmountError) {
    console.log(error.message);
  } else if (error instanceof Error) {
    console.log(error.message);
  }
}

// Try another withdrawal
try {
  omar.withdraw(4000, "5678");
} catch (error) {
  if (error instanceof InsufficientFundsError) {
    console.log(error.message);
  } else if (error instanceof InvalidAmountError) {
    console.log(error.message);
  } else if (error instanceof Error) {
    console.log(error.message);
  }
}

// Add monthly interest
const interest = sara.addMonthlyInterest();

console.log(
  `Sara monthly interest added: ${interest.toLocaleString()} EGP`
);

console.log(
  "Total bank deposits:",
  bank.getTotalDeposits().toLocaleString(),
  "EGP"
);
