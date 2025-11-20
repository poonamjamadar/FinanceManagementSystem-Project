using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Http;
using FinanceManagement.Models;
using FinanceManagement.Data;
using System.Collections.Generic;
using System.IO;
using System.Linq;

namespace FinanceManagement.Controllers
{
    [ApiController]
    [Route("api/employee")]
    public class EmployeeController : ControllerBase
    {
        private readonly AppDbContext _context;

        public EmployeeController(AppDbContext context)
        {
            _context = context;
        }

    
        [HttpPost("login")]
        public IActionResult Login([FromBody] LoginRequest login)
        {
            var user = _context.Users
                .FirstOrDefault(u => u.Email == login.Email && u.Password == login.Password);

            if (user == null)
                return Unauthorized(new { message = "Login failed" });

            return Ok(new
            {
                id = user.Id,
                name = user.Name,
                email = user.Email,
                role = user.Role
            });
        }

        [HttpGet("profile")]
        public IActionResult GetProfile()
        {
            var profile = new
            {
                name = "John Doe",
                employeeId = "EMP-12345",
                email = "johndoe@abstract.com",
                role = "Employee",
                department = "Engineering",
                manager = "Jane Smith",
                phone = "+1 123-456-7890",
                address = "123 Main St",
                region = "North America",
                currency = "INR (₹)"
            };
            return Ok(profile);
        }

        [HttpGet("expenses")]
        public IActionResult GetExpenses()
        {
           
            var expenses = _context.Expenses.ToList();

            return Ok(expenses);
        }

        [HttpPost("expenses")]
        public IActionResult SubmitExpense([FromForm] Expense expense, IFormFile receipt)
        {
            if (receipt != null && receipt.Length > 0)
            {
                var folderPath = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot/receipts");
                Directory.CreateDirectory(folderPath);
                var filePath = Path.Combine(folderPath, receipt.FileName);
                using var stream = new FileStream(filePath, FileMode.Create);
                receipt.CopyTo(stream);
                expense.receiptUrl = $"/receipts/{receipt.FileName}";
            }

            _context.Expenses.Add(expense);
            _context.SaveChanges();
            return Ok(new { message = "Expense submitted successfully." });
        }

        [HttpGet("reimbursement")]
        public IActionResult GetReimbursementStatus()
        {
            
            var reimbursements = _context.Expenses
                .Select(e => new
                {
                    id = e.Id,
                    date = e.DateSubmitted.ToString("yyyy-MM-dd"),
                    desc = e.Title,
                    amount = e.Amount,
                    status = e.Status,
                    credited = e.Status == "Approved" ? e.DateSubmitted.ToString("MMM yyyy") : "-"
                })
                .ToList();

            return Ok(reimbursements);
        }
    }
}
