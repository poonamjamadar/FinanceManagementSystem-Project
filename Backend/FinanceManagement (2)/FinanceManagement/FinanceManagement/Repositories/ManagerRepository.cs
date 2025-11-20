using System.Collections.Generic;

namespace FinanceManagement.Repositories
{
    public class ManagerRepository
    {
        public List<string> FetchAllTeamExpenses()
        {
           
            return new List<string>();
        }

        public string FetchExpenseDetailById(int id)
        {
            
            return "Expense detail";
        }

        public bool UpdateExpenseStatus(int expenseId, string status)
        {
            
            return true;
        }
    }
}
