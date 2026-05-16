using Microsoft.AspNetCore.Mvc;
using SmartHostel.Api.Contracts.Payments;
using SmartHostel.Api.Models;
using SmartHostel.Api.Services;

namespace SmartHostel.Api.Controllers;

[ApiController]
[Route("api/payments")]
public sealed class PaymentsController : ControllerBase
{
    private readonly IPaymentService _paymentService;

    public PaymentsController(IPaymentService paymentService)
    {
        _paymentService = paymentService;
    }

    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<Payment>>> GetPayments(CancellationToken cancellationToken)
    {
        return Ok(await _paymentService.GetAllAsync(cancellationToken));
    }

    [HttpPost]
    public async Task<ActionResult<Payment>> UpsertPayment([FromBody] UpsertPaymentRequest request, CancellationToken cancellationToken)
    {
        var payment = await _paymentService.UpsertAsync(request, cancellationToken);
        return Ok(payment);
    }

    [HttpGet("{paymentId:int}/receipt")]
    public async Task<ActionResult<PaymentReceipt>> GetReceipt(int paymentId, CancellationToken cancellationToken)
    {
        var receipt = await _paymentService.GenerateReceiptAsync(paymentId, cancellationToken);
        return receipt is null ? NotFound() : Ok(receipt);
    }
}
