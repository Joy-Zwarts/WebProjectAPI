using System.Net;
using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;

namespace WebApplication.UnitTests;

public class ProjectsHttpTests : IClassFixture<TestWebApplicationFactory>
{
    private readonly TestWebApplicationFactory _factory;

    public ProjectsHttpTests(TestWebApplicationFactory factory)
    {
        _factory = factory;
    }

    [Fact]
    public async Task GetProjects()
    {
        // arrange
        using var client = _factory.CreateClient();

        // act
        var response = await client.GetAsync("/projects");

        // assert
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }

    [Fact]
    public async Task GetProjectNotFoundId()
    {
        // arrange
        using var client = _factory.CreateClient();
        const int onbekendProjectId = 999999;

        // act
        var response = await client.GetAsync($"/projects/{onbekendProjectId}");

        // assert
        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task GetProjectExistingId()
    {
        // arrange
        using var client = _factory.CreateClient();
        await LoginAndAuthorise(client, "editor@websiteapi.com", "Editor123!");
        var existingProjectID = await MakeProjectEditor(client);

        // act
        var response = await client.GetAsync($"/projects/{existingProjectID}");

        // assert
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }

    [Fact]
    public async Task PostProjectUnauthorized()
    {
        // arrange
        using var client = _factory.CreateClient();
        using var content = new StringContent("{}", Encoding.UTF8, "application/json");

        // act
        var response = await client.PostAsync("/projects", content);

        // assert
        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Fact]
    public async Task PutProjectUnauthorized()
    {
        // arrange
        using var client = _factory.CreateClient();
        using var content = new StringContent("{}", Encoding.UTF8, "application/json");

        // act
        var response = await client.PutAsync("/projects/999999", content);

        // assert
        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Fact]
    public async Task DeleteProjectUnauthorized()
    {
        // arrange
        using var client = _factory.CreateClient();

        // act
        var response = await client.DeleteAsync("/projects/999999");

        // assert
        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Fact]
    public async Task PostProjectEditor()
    {
        // arrange
        using var client = _factory.CreateClient();
        await LoginAndAuthorise(client, "editor@websiteapi.com", "Editor123!");

        using var content = new StringContent(
            "{\"titel\":\"Editor integratietest\",\"beschrijving\":\"Project aangemaakt door Editor\",\"datum\":20261117}",
            Encoding.UTF8,
            "application/json");

        // act
        var response = await client.PostAsync("/projects", content);

        // assert
        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        using var document = JsonDocument.Parse(await response.Content.ReadAsStringAsync());
        Assert.Equal("Editor integratietest", document.RootElement.GetProperty("titel").GetString());
    }

    [Fact]
    public async Task PutProjectEditor()
    {
        // arrange
        using var client = _factory.CreateClient();
        await LoginAndAuthorise(client, "editor@websiteapi.com", "Editor123!");
        var projectId = await MakeProjectEditor(client);

        using var content = new StringContent(
            "{\"titel\":\"Editor update test\",\"beschrijving\":\"Project bijgewerkt door Editor\",\"datum\":20261117}",
            Encoding.UTF8,
            "application/json");

        // act
        var response = await client.PutAsync($"/projects/{projectId}", content);

        // assert
        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
    }

    [Fact]
    public async Task DeleteProjectEditor()
    {
        // arrange
        using var client = _factory.CreateClient();
        await LoginAndAuthorise(client, "editor@websiteapi.com", "Editor123!");
        var projectId = await MakeProjectEditor(client);

        // act
        var response = await client.DeleteAsync($"/projects/{projectId}");

        // assert
        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
    }

    [Fact]
    public async Task PostProjectEditorBadRequest()
    {
        // arrange
        using var client = _factory.CreateClient();
        await LoginAndAuthorise(client, "editor@websiteapi.com", "Editor123!");
        using var content = new StringContent(
            "{\"titel\":\"\",\"beschrijving\":\"Ongeldige test\",\"datum\":20261117}",
            Encoding.UTF8,
            "application/json");

        // act
        var response = await client.PostAsync("/projects", content);

        // assert
        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task PutProjectEditorShowsChange()
    {
        // Arrange
        using var client = _factory.CreateClient();
        await LoginAndAuthorise(client, "editor@websiteapi.com", "Editor123!");
        var projectId = await MakeProjectEditor(client);
        using var content = new StringContent(
            "{\"titel\":\"Project na update\",\"beschrijving\":\"Nieuw\",\"datum\":20261117}",
            Encoding.UTF8,
            "application/json");

        // act
        var updateResponse = await client.PutAsync($"/projects/{projectId}", content);
        var getResponse = await client.GetAsync($"/projects/{projectId}");

        // assert
        Assert.Equal(HttpStatusCode.NoContent, updateResponse.StatusCode);
        Assert.Equal(HttpStatusCode.OK, getResponse.StatusCode);
        using var document = JsonDocument.Parse(await getResponse.Content.ReadAsStringAsync());
        Assert.Equal("Project na update", document.RootElement.GetProperty("titel").GetString());
    }

    [Fact]
    public async Task DeleteProjectEditorNotFound()
    {
        // arrange
        using var client = _factory.CreateClient();
        await LoginAndAuthorise(client, "editor@websiteapi.com", "Editor123!");
        var projectId = await MakeProjectEditor(client);

        // act
        var deleteResponse = await client.DeleteAsync($"/projects/{projectId}");
        var getResponse = await client.GetAsync($"/projects/{projectId}");

        // assert
        Assert.Equal(HttpStatusCode.NoContent, deleteResponse.StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, getResponse.StatusCode);
    }

    private async Task<int> MakeProjectEditor(HttpClient client)
    {
        using var content = new StringContent(
            "{\"titel\":\"Project voor test\",\"beschrijving\":\"Testproject\",\"datum\":20261117}",
            Encoding.UTF8,
            "application/json");

        var response = await client.PostAsync("/projects", content);
        Assert.Equal(HttpStatusCode.Created, response.StatusCode);

        using var document = JsonDocument.Parse(await response.Content.ReadAsStringAsync());
        return document.RootElement.GetProperty("id").GetInt32();
    }

    private static async Task LoginAndAuthorise(HttpClient client, string email, string password)
    {
        using var loginContent = new StringContent(
            JsonSerializer.Serialize(new { email, password }),
            Encoding.UTF8,
            "application/json");

        var loginResponse = await client.PostAsync(
            "/auth/login?useCookies=false&useSessionCookies=false",
            loginContent);

        Assert.Equal(HttpStatusCode.OK, loginResponse.StatusCode);

        using var document = JsonDocument.Parse(await loginResponse.Content.ReadAsStringAsync());
        var accessToken = document.RootElement.GetProperty("accessToken").GetString();
        client.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue("Bearer", accessToken);
    }
}
