using System;
using System.Collections.Generic;
using System.Linq;
using FinanceManagement.Controllers;
using FinanceManagement.Data;
using FinanceManagement.Models;
using FinanceManagement.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Xunit;

namespace FinanceManagement.Tests.Controllers
{
    public class ManagerControllerTests
    {
        private AppDbContext GetInMemoryDbContext()
        {
            var options = new DbContextOptionsBuilder<AppDbContext>()
                .UseInMemoryDatabase(Guid.NewGuid().ToString())
                .Options;

            return new AppDbContext(options);
        }

        [Fact]
        public void GetAllTeamExpenses_ReturnsAllExpenses()
        {
            var context = GetInMemoryDbContext();

            context.Expenses.AddRange(
                new Expense { Title = "Taxi", Amount = 100, Status = "Pending", DateSubmitted = DateTime.Now },
                new Expense { Title = "Hotel", Amount = 500, Status = "Approved", DateSubmitted = DateTime.Now }
            );
            context.SaveChanges();

            var controller = new ManagerController(context);

            var result = controller.GetAllTeamExpenses() as OkObjectResult;
            Assert.NotNull(result);

            var expenses = result.Value as List<Expense>;
            Assert.Equal(2, expenses!.Count);
        }

        [Fact]
        public void GetExpenseDetail_ReturnsNotFound_WhenExpenseDoesNotExist()
        {
            var context = GetInMemoryDbContext();
            var controller = new ManagerController(context);

            var result = controller.GetExpenseDetail(99) as NotFoundObjectResult;

            Assert.NotNull(result);
            Assert.Equal(404, result.StatusCode);
            Assert.Equal("Expense not found.", result.Value);
        }

        [Fact]
        public void GetExpenseDetail_ReturnsOk_WhenExpenseExists()
        {
            var context = GetInMemoryDbContext();

            var exp = new Expense
            {
                Title = "Flight",
                Amount = 2000,
                Status = "Pending",
                DateSubmitted = DateTime.Now
            };
            context.Expenses.Add(exp);
            context.SaveChanges();

            var controller = new ManagerController(context);

            var result = controller.GetExpenseDetail(exp.Id) as OkObjectResult;
            Assert.NotNull(result);
            Assert.Equal(200, result.StatusCode);
        }

        [Fact]
        public void ApproveExpense_ReturnsSuccessMessage_WhenApproved()
        {
            var context = GetInMemoryDbContext();

            context.Expenses.Add(new Expense
            {
                Title = "Meal",
                Amount = 150,
                Status = "Pending",
                DateSubmitted = DateTime.Now
            });
            context.SaveChanges();

            var controller = new ManagerController(context);

            var result = controller.ApproveExpense(1) as OkObjectResult;

            Assert.NotNull(result);
            Assert.Equal($"Expense 1 approved successfully.", result.Value);
            var updated = context.Expenses.First(e => e.Id == 1);
            Assert.Equal("Approved", updated.Status);
        }

        [Fact]
        public void ApproveExpense_ReturnsFailedMessage_WhenExpenseNotFound()
        {
            var context = GetInMemoryDbContext();
            var controller = new ManagerController(context);

            var result = controller.ApproveExpense(10) as OkObjectResult;

            Assert.NotNull(result);
            Assert.Equal("Approval failed.", result.Value);
        }

        [Fact]
        public void RejectExpense_ReturnsSuccessMessage_WhenRejected()
        {
            var context = GetInMemoryDbContext();

            context.Expenses.Add(new Expense
            {
                Title = "Snacks",
                Amount = 50,
                Status = "Pending",
                DateSubmitted = DateTime.Now
            });
            context.SaveChanges();

            var controller = new ManagerController(context);

            var result = controller.RejectExpense(1) as OkObjectResult;

            Assert.NotNull(result);
            Assert.Equal($"Expense 1 rejected successfully.", result.Value);

            var updated = context.Expenses.First(e => e.Id == 1);
            Assert.Equal("Rejected", updated.Status);
        }

        [Fact]
        public void RejectExpense_ReturnsFailedMessage_WhenExpenseNotFound()
        {
            var context = GetInMemoryDbContext();
            var controller = new ManagerController(context);

            var result = controller.RejectExpense(20) as OkObjectResult;

            Assert.NotNull(result);
            Assert.Equal("Rejection failed.", result.Value);
        }

        [Fact]
        public void GetReports_ReturnsListOfReportStrings()
        {
            var context = GetInMemoryDbContext();

            context.Expenses.AddRange(
                new Expense { Title = "Taxi", Amount = 100, Status = "Approved", DateSubmitted = DateTime.Now },
                new Expense { Title = "Hotel", Amount = 200, Status = "Pending", DateSubmitted = DateTime.Now },
                new Expense { Title = "Food", Amount = 50, Status = "Rejected", DateSubmitted = DateTime.Now }
            );
            context.SaveChanges();

            var controller = new ManagerController(context);

            var result = controller.GetReports() as OkObjectResult;

            Assert.NotNull(result);
            var reports = result.Value as List<string>;

            Assert.Equal(3, reports!.Count);
        }

        [Fact]
        public void ExportExpenses_ReturnsFileResult()
        {
            var context = GetInMemoryDbContext();
            var controller = new ManagerController(context);

            var result = controller.ExportExpenses() as FileContentResult;

            Assert.NotNull(result);
            Assert.Equal("text/csv", result.ContentType);
            Assert.Equal("expenses_export.csv", result.FileDownloadName);
        }
    }
}
