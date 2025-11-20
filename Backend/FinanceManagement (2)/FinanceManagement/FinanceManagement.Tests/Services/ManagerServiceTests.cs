using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using FinanceManagement.Data;
using FinanceManagement.Models;
using FinanceManagement.Services;
using Microsoft.EntityFrameworkCore;
using Xunit;

namespace FinanceManagement.Tests.Services
{
    public class ManagerServiceTests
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
                new Expense { Title = "Taxi", Amount = 100 },
                new Expense { Title = "Food", Amount = 200 }
            );
            context.SaveChanges();

            var service = new ManagerService(context);

            var result = service.GetAllTeamExpenses();

            Assert.Equal(2, result.Count);
        }

        [Fact]
        public void GetExpenseDetail_ReturnsCorrectExpense()
        {
            
            var context = GetInMemoryDbContext();
            var exp = new Expense { Title = "Taxi", Amount = 100 };
            context.Expenses.Add(exp);
            context.SaveChanges();

            var service = new ManagerService(context);

            var result = service.GetExpenseDetail(exp.Id);

            Assert.NotNull(result);
            Assert.Equal("Taxi", result.Title);
        }

        [Fact]
        public void ApproveExpense_ReturnsTrueAndUpdatesStatus_WhenExpenseExists()
        {
            
            var context = GetInMemoryDbContext();
            var exp = new Expense { Title = "Taxi", Amount = 100, Status = "Pending" };
            context.Expenses.Add(exp);
            context.SaveChanges();

            var service = new ManagerService(context);

            var result = service.ApproveExpense(exp.Id);

            Assert.True(result);
            Assert.Equal("Approved", context.Expenses.First(e => e.Id == exp.Id).Status);
        }

        [Fact]
        public void ApproveExpense_ReturnsFalse_WhenExpenseNotFound()
        {
           
            var context = GetInMemoryDbContext();
            var service = new ManagerService(context);

            var result = service.ApproveExpense(999);

            Assert.False(result);
        }

        [Fact]
        public void RejectExpense_ReturnsTrueAndUpdatesStatus_WhenExpenseExists()
        {
          
            var context = GetInMemoryDbContext();
            var exp = new Expense { Title = "Taxi", Amount = 100, Status = "Pending" };
            context.Expenses.Add(exp);
            context.SaveChanges();

            var service = new ManagerService(context);

            var result = service.RejectExpense(exp.Id);

            Assert.True(result);
            Assert.Equal("Rejected", context.Expenses.First(e => e.Id == exp.Id).Status);
        }

        [Fact]
        public void RejectExpense_ReturnsFalse_WhenExpenseNotFound()
        {
            
            var context = GetInMemoryDbContext();
            var service = new ManagerService(context);

            var result = service.RejectExpense(999);

            Assert.False(result);
        }

        [Fact]
        public void GetReports_ReturnsCorrectCounts()
        {
           
            var context = GetInMemoryDbContext();
            context.Expenses.AddRange(
                new Expense { Status = "Approved" },
                new Expense { Status = "Approved" },
                new Expense { Status = "Pending" },
                new Expense { Status = "Rejected" },
                new Expense { Status = "Rejected" }
            );
            context.SaveChanges();

            var service = new ManagerService(context);

            var report = service.GetReports();

            Assert.Equal(3, report.Count);
            Assert.Contains("Approved: 2", report);
            Assert.Contains("Pending: 1", report);
            Assert.Contains("Rejected: 2", report);
        }

        [Fact]
        public void ExportExpensesToCsv_ReturnsNonEmptyCsv()
        {
        
            var context = GetInMemoryDbContext();
            context.Expenses.Add(new Expense
            {
                Title = "Taxi",
                Amount = 100,
                Status = "Approved",
                DateSubmitted = DateTime.Now
            });
            context.SaveChanges();

            var service = new ManagerService(context);
          
            var bytes = service.ExportExpensesToCsv();
            var csv = Encoding.UTF8.GetString(bytes);

            Assert.Contains("ID,Title,Amount,Status,DateSubmitted", csv);
            Assert.Contains("Taxi", csv);
        }
    }
}
