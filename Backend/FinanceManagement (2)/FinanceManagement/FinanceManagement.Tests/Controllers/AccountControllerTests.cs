using System;
using System.Linq;
using FinanceManagement.Controllers;
using FinanceManagement.Data;
using FinanceManagement.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Xunit;

namespace FinanceManagement.Tests.Controllers
{
    public class AccountControllerTests
    {
        private AppDbContext GetInMemoryDbContext()
        {
            var options = new DbContextOptionsBuilder<AppDbContext>()
                .UseInMemoryDatabase(Guid.NewGuid().ToString())
                .Options;

            return new AppDbContext(options);
        }

        [Fact]
        public void Login_ReturnsUnauthorized_WhenUserDoesNotExist()
        {
           
            var context = GetInMemoryDbContext();
            var controller = new AccountController(context);

            var loginRequest = new LoginRequest
            {
                Email = "wrong@test.com",
                Password = "wrongpass"
            };

            var result = controller.Login(loginRequest) as UnauthorizedObjectResult;
           
            Assert.NotNull(result);
            Assert.Equal(401, result.StatusCode);
            Assert.Equal("Invalid credentials", result.Value);
        }

        [Fact]
        public void Login_ReturnsOk_WhenUserExists()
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

            var controller = new AccountController(context);

            var loginRequest = new LoginRequest
            {
                Email = "poona@test.com",
                Password = "12345"
            };

            var result = controller.Login(loginRequest) as OkObjectResult;

            Assert.NotNull(result);
            Assert.Equal(200, result.StatusCode);

            var response = result.Value!;
            var responseType = response.GetType();

            Assert.Equal(user.Id, (int)responseType.GetProperty("Id")!.GetValue(response)!);
            Assert.Equal("Poonam", (string)responseType.GetProperty("Name")!.GetValue(response)!);
            Assert.Equal("poona@test.com", (string)responseType.GetProperty("Email")!.GetValue(response)!);
            Assert.Equal("Employee", (string)responseType.GetProperty("Role")!.GetValue(response)!);
        }
    }
}
