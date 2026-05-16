using Microsoft.AspNetCore.Mvc;
using SmartHostel.Api.Contracts.Wardens;
using SmartHostel.Api.Models;
using SmartHostel.Api.Services;

namespace SmartHostel.Api.Controllers;

[ApiController]
[Route("api/wardens")]
public sealed class WardensController : ControllerBase
{
    private readonly IWardenService _wardenService;

    public WardensController(IWardenService wardenService)
    {
        _wardenService = wardenService;
    }

    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<Warden>>> GetWardens(CancellationToken cancellationToken)
    {
        return Ok(await _wardenService.GetAllAsync(cancellationToken));
    }

    [HttpPost]
    public async Task<ActionResult<Warden>> CreateWarden([FromBody] CreateWardenRequest request, CancellationToken cancellationToken)
    {
        var warden = await _wardenService.CreateAsync(request, cancellationToken);
        return CreatedAtAction(nameof(GetWardens), new { wardenId = warden.WardenId }, warden);
    }

    [HttpPatch("{wardenId:int}/deactivate")]
    public async Task<IActionResult> DeactivateWarden(int wardenId, CancellationToken cancellationToken)
    {
        var updated = await _wardenService.DeactivateAsync(wardenId, cancellationToken);
        return updated ? NoContent() : NotFound();
    }
}
