using System.Collections.Generic;
using FinanceManagement.Controllers;
using Microsoft.AspNetCore.Mvc;
using Xunit;

namespace FinanceManagement.Tests.Controllers
{
    public class ReimbursementControllerTests
    {       

        [Fact]
        public void GetReimbursements_ReturnsListAndStatus200()
        {
            var controller = new ReimbursementController();

            var result = controller.GetReimbursements() as OkObjectResult;

            Assert.NotNull(result);
            Assert.Equal(200, result.StatusCode);

            var reimbursements = result.Value as List<ReimbursementModel>;
            Assert.NotNull(reimbursements);
            Assert.Equal(4, reimbursements.Count); 
        }

        [Fact]
        public void GetReimbursementDetail_ReturnsCorrectModel()
        {
            var controller = new ReimbursementController();

            int id = 101;
            var result = controller.GetReimbursementDetail(id) as OkObjectResult;

            Assert.NotNull(result);
            Assert.Equal(200, result.StatusCode);

            var model = result.Value as ReimbursementModel;

            Assert.NotNull(model);
            Assert.Equal(id, model.Id);
            Assert.Equal("Team Lunch", model.Description);
        }
    }
}
