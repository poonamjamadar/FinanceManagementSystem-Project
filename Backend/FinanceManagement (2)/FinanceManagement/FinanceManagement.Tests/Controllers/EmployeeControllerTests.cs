using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Text;
using FinanceManagement.Controllers;
using FinanceManagement.Data;
using FinanceManagement.Models;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Moq;
using Xunit;

namespace FinanceManagement.Tests.Controllers
{
    public class EmployeeControllerTests
    {
        private AppDbContext GetInMemoryDbContext()
        {
            var options = new DbContextOptionsBuilder<AppDbContext>()
                .UseInMemoryDatabase(Guid.NewGuid().ToString())
                .Options;

            return new AppDbContext(options);
        }

        [Fact]
        public void Login_ReturnsUnauthorized_WhenInvalidCredentials()
        {
            var context = GetInMemoryDbContext();
            var controller = new EmployeeController(context);

            var loginRequest = new LoginRequest
            {
                Email = "invalid@test.com",
                Password = "wrongpass"
            };

            var result = controller.Login(loginRequest) as UnauthorizedObjectResult;

            Assert.NotNull(result);
            Assert.Equal(401, result.StatusCode);
        }

        [Fact]
        public void Login_ReturnsOk_WhenValidCredentials()
        {
            var context = GetInMemoryDbContext();

            var user = new User
            {
                Name = "Poonam",
                Email = "poona@test.com",
                Password = "12345",
                Role = "Employee"
            };
            context.Users.Add(user);
            context.SaveChanges();

            var controller = new EmployeeController(context);

            var loginRequest = new LoginRequest
            {
                Email = "poona@test.com",
                Password = "12345"
            };

            var result = controller.Login(loginRequest) as OkObjectResult;

            Assert.NotNull(result);
            Assert.Equal(200, result.StatusCode);

            var response = result.Value!;
            var t = response.GetType();

            Assert.Equal(user.Id, (int)t.GetProperty("id")!.GetValue(response)!);
            Assert.Equal("Poonam", (string)t.GetProperty("name")!.GetValue(response)!);
        }

        [Fact]
        public void GetProfile_ReturnsOkWithProfileData()
        {
            var context = GetInMemoryDbContext();
            var controller = new EmployeeController(context);

            var result = controller.GetProfile() as OkObjectResult;

            Assert.NotNull(result);
            Assert.Equal(200, result.StatusCode);
            Assert.NotNull(result.Value);
        }

        [Fact]
        public void GetExpenses_ReturnsAllExpenses()
        {
            var context = GetInMemoryDbContext();

            context.Expenses.AddRange(
                new Expense { Title = "Taxi", Amount = 100, Status = "Pending", DateSubmitted = DateTime.Now },
                new Expense { Title = "Food", Amount = 200, Status = "Approved", DateSubmitted = DateTime.Now }
            );
            context.SaveChanges();

            var controller = new EmployeeController(context);

            var result = controller.GetExpenses() as OkObjectResult;

            Assert.NotNull(result);
            var expenses = result.Value as List<Expense>;
            Assert.Equal(2, expenses!.Count);
        }

        [Fact]
        public void SubmitExpense_SavesExpense_ToDatabase()
        {
            var context = GetInMemoryDbContext();
            var controller = new EmployeeController(context);

            var expense = new Expense
            {
                Title = "Taxi",
                Amount = 150,
                Status = "Pending",
                DateSubmitted = DateTime.Now
            };

            var fileMock = new Mock<IFormFile>();
            var content = "Fake file content";
            var fileName = "receipt.png";
            var stream = new MemoryStream(Encoding.UTF8.GetBytes(content));
            fileMock.Setup(f => f.OpenReadStream()).Returns(stream);
            fileMock.Setup(f => f.FileName).Returns(fileName);
            fileMock.Setup(f => f.Length).Returns(stream.Length);

            var result = controller.SubmitExpense(expense, fileMock.Object) as OkObjectResult;

            Assert.NotNull(result);
            Assert.Equal(200, result.StatusCode);
            Assert.Single(context.Expenses);
        }

        [Fact]
        public void GetReimbursementStatus_ReturnsMappedData()
        {
            var context = GetInMemoryDbContext();

            context.Expenses.AddRange(
                new Expense { Title = "Taxi", Amount = 100, Status = "Approved", DateSubmitted = new DateTime(2025, 1, 10) },
                new Expense { Title = "Food", Amount = 200, Status = "Pending", DateSubmitted = new DateTime(2025, 1, 15) }
            );
            context.SaveChanges();

            var controller = new EmployeeController(context);

            var result = controller.GetReimbursementStatus() as OkObjectResult;

            Assert.NotNull(result);

            var reimbursements = result.Value as IEnumerable<object>;
            Assert.Equal(2, reimbursements!.Count());
        }
    }
}
