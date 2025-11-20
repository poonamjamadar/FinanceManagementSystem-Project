using System;
using System.Collections.Generic;
using System.Linq;
using FinanceManagement.Controllers;
using FinanceManagement.Data;
using FinanceManagement.DTOs;
using FinanceManagement.Models;
using FinanceManagement.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Xunit;

namespace FinanceManagement.Tests.Controllers
{
    public class FinanceControllerTests
    {
        private FinanceController GetController(out AppDbContext context)
        {
            var options = new DbContextOptionsBuilder<AppDbContext>()
                .UseInMemoryDatabase(Guid.NewGuid().ToString())
                .Options;

            context = new AppDbContext(options);
            var service = new FinanceService(context);

            return new FinanceController(service);
        }

        [Fact]
        public void GetSummary_ReturnsOk()
        {
            var controller = GetController(out var context);

            context.Expenses.Add(new Expense { Amount = 100, Status = "Pending", DateSubmitted = DateTime.Now });
            context.Expenses.Add(new Expense { Amount = 200, Status = "Approved", DateSubmitted = DateTime.Now });
            context.SaveChanges();

            var result = controller.GetSummary() as OkObjectResult;

            Assert.NotNull(result);
            Assert.Equal(200, result.StatusCode);
        }

        [Fact]
        public void GetAnnualBreakdown_ReturnsOk()
        {
            var controller = GetController(out var context);

            context.Expenses.Add(new Expense { Amount = 100, DateSubmitted = new DateTime(2025, 1, 5) });
            context.SaveChanges();

            var result = controller.GetAnnualBreakdown() as OkObjectResult;

            Assert.NotNull(result);
            Assert.Equal(200, result.StatusCode);
        }

        [Fact]
        public void GetTeamSummary_ReturnsOk()
        {
            var controller = GetController(out var context);

            context.Expenses.Add(new Expense { Amount = 100, Role = "Dev" });
            context.SaveChanges();

            var result = controller.GetTeamSummary() as OkObjectResult;

            Assert.NotNull(result);
            Assert.Equal(200, result.StatusCode);
        }

        [Fact]
        public void GetRecentExpenses_ReturnsOk()
        {
            var controller = GetController(out var context);

            context.Users.Add(new User { Name = "Poonam", Role = "Dev", Email = "p@test.com", Password = "123" });
            context.SaveChanges();

            context.Expenses.Add(new Expense
            {
                Title = "Test",
                Amount = 100,
                Status = "Pending",
                DateSubmitted = DateTime.Now,
                EmployeeId = context.Users.First().Id,
                Role = "Dev"
            });
            context.SaveChanges();

            var result = controller.GetRecentExpenses() as OkObjectResult;

            Assert.NotNull(result);
            Assert.Equal(200, result.StatusCode);
        }

        [Fact]
        public void GetExpenseDetails_ReturnsOk()
        {
            var controller = GetController(out var context);

            var user = new User { Name = "Sam", Email = "s@test.com", Password = "123", Role = "Dev" };
            context.Users.Add(user);
            context.SaveChanges();

            var expense = new Expense
            {
                Title = "Taxi",
                Amount = 50,
                Status = "Pending",
                DateSubmitted = DateTime.Now,
                EmployeeId = user.Id,
                Role = "Dev"
            };
            context.Expenses.Add(expense);
            context.SaveChanges();

            var result = controller.GetExpenseDetails(expense.Id) as OkObjectResult;

            Assert.NotNull(result);
            Assert.Equal(200, result.StatusCode);
        }

        [Fact]
        public void UpdateExpenseStatus_ReturnsOk()
        {
            var controller = GetController(out var context);

            context.Expenses.Add(new Expense { Title = "Test", Amount = 50, Status = "Pending", DateSubmitted = DateTime.Now });
            context.SaveChanges();

            var dto = new ExpenseStatusDto { Status = "Approved" };

            var result = controller.UpdateExpenseStatus(1, dto) as OkResult;

            Assert.NotNull(result);
            Assert.Equal(200, result.StatusCode);
            Assert.Equal("Approved", context.Expenses.First().Status);
        }

        [Fact]
        public void GetExpenseReceipt_ReturnsOk()
        {
            var controller = GetController(out var context);

            context.Expenses.Add(new Expense
            {
                Title = "Taxi",
                Amount = 80,
                Status = "Pending",
                DateSubmitted = DateTime.Now,
                receiptUrl = "http://test.com/receipt.png"
            });
            context.SaveChanges();

            var result = controller.GetExpenseReceipt(1) as OkObjectResult;

            Assert.NotNull(result);
            Assert.Equal(200, result.StatusCode);

            var obj = result.Value!;
            var url = obj.GetType().GetProperty("url")!.GetValue(obj)!.ToString();

            Assert.Equal("http://test.com/receipt.png", url);
        }

        [Fact]
        public void GetExpensesByFilter_ReturnsOk()
        {
            var controller = GetController(out var context);

            var user = new User { Name = "Dev1", Email = "d@test.com", Password = "123", Role = "Dev" };
            context.Users.Add(user);
            context.SaveChanges();

            context.Expenses.Add(new Expense
            {
                Title = "Food",
                Amount = 100,
                Status = "Approved",
                DateSubmitted = DateTime.Now,
                EmployeeId = user.Id,
                Role = "Dev"
            });
            context.SaveChanges();

            var filter = new ExpenseFilterDto { Team = "Dev" };

            var result = controller.GetExpensesByFilter(filter) as OkObjectResult;

            Assert.NotNull(result);
            Assert.Equal(200, result.StatusCode);
        }

        [Fact]
        public void AddNewExpense_ReturnsOk()
        {
            var controller = GetController(out var context);

            context.Users.Add(new User { Name = "Poonam", Email = "p@test.com", Password = "123", Role = "Dev" });
            context.SaveChanges();

            var dto = new ExpenseDto
            {
                Title = "Trip",
                Amount = 50,
                EmployeeName = "Poonam",
                Role = "Dev",
                ReceiptUrl = "http://test.com",
                Category = "Travel"
            };

            var result = controller.AddNewExpense(dto) as OkResult;

            Assert.NotNull(result);
            Assert.Equal(200, result.StatusCode);
            Assert.Single(context.Expenses);
        }
    }
}
