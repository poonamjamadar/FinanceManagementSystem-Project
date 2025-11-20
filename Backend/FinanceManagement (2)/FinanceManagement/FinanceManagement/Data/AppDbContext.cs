using Microsoft.EntityFrameworkCore;
using FinanceManagement.Models;

namespace FinanceManagement.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

        public DbSet<Expense> Expenses { get; set; }
        public DbSet<User> Users { get; set; }

        protected override void OnConfiguring(DbContextOptionsBuilder optionsBuilder)
        {
            if (!optionsBuilder.IsConfigured)
            {
                optionsBuilder.UseMySql("server=localhost;database=finance_db;user=root;password=pooni;",
                  new MySqlServerVersion(new Version(8, 0, 28)));
            }
        }
    }
}
