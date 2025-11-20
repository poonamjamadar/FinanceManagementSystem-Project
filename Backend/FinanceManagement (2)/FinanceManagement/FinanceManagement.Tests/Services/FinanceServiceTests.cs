using System;
using System.Collections.Generic;
using System.Linq;
using FinanceManagement.Data;
using FinanceManagement.DTOs;
using FinanceManagement.Models;
using FinanceManagement.Services;
using Microsoft.EntityFrameworkCore;
using Xunit;

namespace FinanceManagement.Tests.Services
{
    public class FinanceServiceTests
    {
        private AppDbContext GetInMemoryDbContext()
        {
            var options = new DbContextOptionsBuilder<AppDbContext>()
                .UseInMemoryDatabase(Guid.NewGuid().ToString())
                .Options;

            return new AppDbContext(options);
        }

        [Fact]
        public void GetDashboardSummary_ReturnsCorrectTotals()
        {
            var context = GetInMemoryDbContext();

            context.Expenses.AddRange(
                new Expense { Title = "Taxi", Amount = 100, Status = "Pending", DateSubmitted = DateTime.Now },
                new Expense { Title = "Food", Amount = 200, Status = "Approved", DateSubmitted = DateTime.Now },
                new Expense { Title = "Stay", Amount = 300, Status = "Credited", DateSubmitted = DateTime.Now },
                new Expense { Title = "Old", Amount = 400, Status = "Approved", DateSubmitted = DateTime.Now.AddMonths(-1) }
            );
            context.SaveChanges();

            var service = new FinanceService(context);

            var result = service.GetDashboardSummary();

            Assert.Equal(100, result.PendingTotal);
            Assert.Equal(200 + 300 + 400, result.ApprovedTotal);
            Assert.Equal(3, result.SubmissionsCount);
        }

        [Fact]
        public void GetAnnualExpenseBreakdown_GroupsByMonth()
        {
            var context = GetInMemoryDbContext();

            context.Expenses.AddRange(
                new Expense { Amount = 100, DateSubmitted = new DateTime(2025, 1, 10) },
                new Expense { Amount = 200, DateSubmitted = new DateTime(2025, 1, 15) },
                new Expense { Amount = 300, DateSubmitted = new DateTime(2025, 2, 5) }
            );
            context.SaveChanges();

            var service = new FinanceService(context);
            var result = service.GetAnnualExpenseBreakdown().ToList();

            Assert.Equal(2, result.Count);
        }

        [Fact]
        public void GetTeamWiseExpense_GroupsByRole()
        {
            var context = GetInMemoryDbContext();

            context.Expenses.AddRange(
                new Expense { Amount = 100, Role = "Developer" },
                new Expense { Amount = 200, Role = "Developer" },
                new Expense { Amount = 300, Role = "Manager" }
            );
            context.SaveChanges();

            var service = new FinanceService(context);
            var result = service.GetTeamWiseExpense().ToList();

            Assert.Equal(2, result.Count);
        }

        [Fact]
        public void GetRecentExpenses_ReturnsTop10WithUserNames()
        {
            var context = GetInMemoryDbContext();

            var user = new User
            {
                Name = "Poonam",
                Role = "Employee",
                Email = "test@example.com",
                Password = "pass123"
            };

            context.Users.Add(user);
            context.SaveChanges();

            for (int i = 0; i < 12; i++)
            {
                context.Expenses.Add(new Expense
                {
                    Title = $"Expense {i + 1}",
                    Amount = 100 + i,
                    Status = "Pending",
                    DateSubmitted = DateTime.Now.AddDays(-i),
                    EmployeeId = user.Id,
                    Role = "Employee",
                    receiptUrl = "http://test.com/r.png",
                    Category = "Test"
                });
            }
            context.SaveChanges();

            var service = new FinanceService(context);
            var result = service.GetRecentExpenses();

            Assert.Equal(10, result.Count);
            Assert.Equal("Poonam", result.First().EmployeeName);
        }

        [Fact]
        public void GetExpenseDetails_ReturnsCorrectExpenseDto()
        {
            var context = GetInMemoryDbContext();

            var user = new User
            {
                Name = "Poonam",
                Role = "Employee",
                Email = "test@example.com",
                Password = "pass123"
            };

            context.Users.Add(user);
            context.SaveChanges();

            var expense = new Expense
            {
                Title = "Taxi",
                Amount = 150,
                Status = "Pending",
                DateSubmitted = DateTime.Now,
                EmployeeId = user.Id,
                Role = "Employee",
                receiptUrl = "http://test.com/r.png",
                Category = "Travel"
            };
            context.Expenses.Add(expense);
            context.SaveChanges();

            var service = new FinanceService(context);
            var dto = service.GetExpenseDetails(expense.Id);

            Assert.NotNull(dto);
            Assert.Equal(expense.Id, dto.Id);
            Assert.Equal("Taxi", dto.Title);
            Assert.Equal("Poonam", dto.EmployeeName);
        }

        [Fact]
        public void UpdateExpenseStatus_ChangesStatus_WhenExpenseExists()
        {
            var context = GetInMemoryDbContext();

            var expense = new Expense
            {
                Title = "Taxi",
                Amount = 100,
                Status = "Pending",
                DateSubmitted = DateTime.Now
            };
            context.Expenses.Add(expense);
            context.SaveChanges();

            var service = new FinanceService(context);

            service.UpdateExpenseStatus(expense.Id, "Approved");

            var updated = context.Expenses.First(e => e.Id == expense.Id);
            Assert.Equal("Approved", updated.Status);
        }

        [Fact]
        public void GetExpenseReceiptUrl_ReturnsCorrectUrl()
        {
            var context = GetInMemoryDbContext();

            var expense = new Expense
            {
                Title = "Taxi",
                Amount = 100,
                Status = "Pending",
                DateSubmitted = DateTime.Now,
                receiptUrl = "http://test.com/r.png"
            };
            context.Expenses.Add(expense);
            context.SaveChanges();

            var service = new FinanceService(context);
            var url = service.GetExpenseReceiptUrl(expense.Id);

            Assert.Equal("http://test.com/r.png", url);
        }

        [Fact]
        public void GetExpensesByFilter_FiltersCorrectly()
        {
            var context = GetInMemoryDbContext();

            var user1 = new User
            {
                Name = "Emp1",
                Role = "Developer",
                Email = "dev@example.com",
                Password = "1234"
            };

            var user2 = new User
            {
                Name = "Emp2",
                Role = "Manager",
                Email = "mgr@example.com",
                Password = "1234"
            };

            context.Users.AddRange(user1, user2);
            context.SaveChanges();

            context.Expenses.AddRange(
                new Expense
                {
                    Title = "Dev Approved",
                    Amount = 100,
                    Status = "Approved",
                    DateSubmitted = new DateTime(2025, 1, 10),
                    EmployeeId = user1.Id,
                    Role = "Developer"
                },
                new Expense
                {
                    Title = "Dev Pending",
                    Amount = 200,
                    Status = "Pending",
                    DateSubmitted = new DateTime(2025, 1, 15),
                    EmployeeId = user1.Id,
                    Role = "Developer"
                },
                new Expense
                {
                    Title = "Manager Approved",
                    Amount = 300,
                    Status = "Approved",
                    DateSubmitted = new DateTime(2025, 1, 20),
                    EmployeeId = user2.Id,
                    Role = "Manager"
                }
            );
            context.SaveChanges();

            var service = new FinanceService(context);
            var filter = new ExpenseFilterDto
            {
                Team = "Developer",
                Status = "Approved",
                DateFrom = new DateTime(2025, 1, 1),
                DateTo = new DateTime(2025, 1, 31)
            };

            var result = service.GetExpensesByFilter(filter).ToList();

            Assert.Single(result);
            Assert.Equal("Dev Approved", result[0].Title);
        }

        [Fact]
        public void AddExpense_CreatesNewExpense_WhenEmployeeExists()
        {
            var context = GetInMemoryDbContext();

            var emp = new User
            {
                Name = "Poonam",
                Role = "Employee",
                Email = "p@example.com",
                Password = "1234"
            };
            context.Users.Add(emp);
            context.SaveChanges();

            var service = new FinanceService(context);

            var dto = new ExpenseDto
            {
                Title = "Taxi Bill",
                Amount = 150,
                EmployeeName = "Poonam",
                Role = "Employee",
                ReceiptUrl = "http://test.com/r.png",
                Category = "Travel"
            };

            service.AddExpense(dto);

            var exp = context.Expenses.FirstOrDefault();
            Assert.NotNull(exp);
            Assert.Equal("Taxi Bill", exp.Title);
            Assert.Equal(150, exp.Amount);
            Assert.Equal("Pending", exp.Status);
            Assert.Equal(emp.Id, exp.EmployeeId);
        }

        [Fact]
        public void AddExpense_ThrowsException_WhenEmployeeNotFound()
        {
            var context = GetInMemoryDbContext();
            var service = new FinanceService(context);

            var dto = new ExpenseDto
            {
                Title = "Taxi Bill",
                Amount = 150,
                EmployeeName = "Unknown",
                Role = "Employee"
            };

            Assert.Throws<ArgumentException>(() => service.AddExpense(dto));
        }
    }
}
