using System.Net;
using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;
using Microsoft.AspNetCore.Mvc.Testing;

namespace WebApplication.UnitTests;

public class BlogpostsHttpTests : IClassFixture<TestWebApplicationFactory>
{
   private readonly TestWebApplicationFactory _factory;

    public BlogpostsHttpTests(TestWebApplicationFactory factory)
    {
        _factory = factory;
    }

    [Fact]
    public async Task GetBlogposts()
    {
        // arrange
        using var client = _factory.CreateClient();

        // act
        var response = await client.GetAsync("/blogposts");

        // assert
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }

    [Fact]
    public async Task GetBlogpostNotFoundId()
    {
        // arrange
        using var client = _factory.CreateClient();
        const int onbekendBlogpostId = 999999;

        // act
        var response = await client.GetAsync($"/blogposts/{onbekendBlogpostId}");

        // assert
        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task GetBlogpostExistingId()
    {
        // arrange
        using var client = _factory.CreateClient();
        var responseList = await client.GetAsync("/blogposts");
        Assert.Equal(HttpStatusCode.OK, responseList.StatusCode);

        var jsonList = await responseList.Content.ReadAsStringAsync();
        using var jsonParsed = JsonDocument.Parse(jsonList);
        var ExistingBlogpostId = jsonParsed.RootElement
            .EnumerateArray()
            .First()
            .GetProperty("id")
            .GetInt32();

        // act
        var response = await client.GetAsync($"/blogposts/{ExistingBlogpostId}");

        // assert
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }

    [Fact]
    public async Task PostBlogpostUnauthorized()
    {
        // arrange
        using var client = _factory.CreateClient();
        using var content = new StringContent(
            "{\"publicatiedatum\":\"2026-11-17T00:00:00Z\",\"inhoud\":\"Testblogpost\"}",
            Encoding.UTF8,
            "application/json");

        // act
        var response = await client.PostAsync("/blogposts", content);

        // assert
        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Fact]
    public async Task PutBlogpostUnauthorized()
    {
        // arrange
        using var client = _factory.CreateClient();
        using var content = new StringContent(
            "{\"publicatiedatum\":\"2026-11-17T00:00:00Z\",\"inhoud\":\"Aangepaste testblogpost\"}",
            Encoding.UTF8,
            "application/json");

        // act
        var response = await client.PutAsync("/blogposts/999999", content);

        // assert
        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Fact]
    public async Task DeleteBlogpostUnauthorized()
    {
        // arrange
        using var client = _factory.CreateClient();

        // act
        var response = await client.DeleteAsync("/blogposts/999999");

        // assert
        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Fact]
    public async Task PostBlogpostEditor()
    {
        // arrange
        using var client = _factory.CreateClient();
        await LoginAndAuthorise(client, "editor@websiteapi.com", "Editor123!");

        using var content = new StringContent(
            "{\"publicatiedatum\":\"2026-11-17T00:00:00Z\",\"inhoud\":\"Blogpost aangemaakt door Editor\"}",
            Encoding.UTF8,
            "application/json");

        // act
        var response = await client.PostAsync("/blogposts", content);

        // assert
        Assert.Equal(HttpStatusCode.Created, response.StatusCode);

        var responseJson = await response.Content.ReadAsStringAsync();
        using var responseParsed = JsonDocument.Parse(responseJson);

        Assert.Equal(
            "Blogpost aangemaakt door Editor",
            responseParsed.RootElement.GetProperty("inhoud").GetString());
    }

    [Fact]
    public async Task PutBlogpostEditor()
    {
        // arrange
        var testData = await MakeBlogpostEditor();
        using var client = testData.Client;
        var blogpostId = testData.BlogpostId;

        using var content = new StringContent(
            "{\"publicatiedatum\":\"2026-11-17T00:00:00Z\",\"inhoud\":\"Blogpost bijgewerkt door Editor\"}",
            Encoding.UTF8,
            "application/json");

        // act
        var response = await client.PutAsync($"/blogposts/{blogpostId}", content);

        // assert
        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
    }

    [Fact]
    public async Task DeleteBlogpostEditor()
    {
        // arrange
        var testData = await MakeBlogpostEditor();
        using var client = testData.Client;
        var blogpostId = testData.BlogpostId;

        // act
        var response = await client.DeleteAsync($"/blogposts/{blogpostId}");

        // assert
        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
    }

    [Fact]
    public async Task PostBlogpostEditorBadRequest()
    {
        // arrange
        using var client = _factory.CreateClient();
        await LoginAndAuthorise(client, "editor@websiteapi.com", "Editor123!");
        using var content = new StringContent(
            "{\"publicatiedatum\":\"2026-11-17T00:00:00Z\",\"inhoud\":\"\"}",
            Encoding.UTF8,
            "application/json");

        // act
        var response = await client.PostAsync("/blogposts", content);

        // assert
        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task PutBlogpostEditorShowsChange()
    {
        // arrange
        var testData = await MakeBlogpostEditor();
        using var client = testData.Client;
        var blogpostId = testData.BlogpostId;
        using var content = new StringContent(
            "{\"publicatiedatum\":\"2026-11-17T00:00:00Z\",\"inhoud\":\"Blogpost na update\"}",
            Encoding.UTF8,
            "application/json");

        // act
        var updateResponse = await client.PutAsync($"/blogposts/{blogpostId}", content);
        var getResponse = await client.GetAsync($"/blogposts/{blogpostId}");

        // assert
        Assert.Equal(HttpStatusCode.NoContent, updateResponse.StatusCode);
        Assert.Equal(HttpStatusCode.OK, getResponse.StatusCode);
        using var updatedDocument = JsonDocument.Parse(await getResponse.Content.ReadAsStringAsync());
        Assert.Equal("Blogpost na update", updatedDocument.RootElement.GetProperty("inhoud").GetString());
    }

    [Fact]
    public async Task DeleteBlogpostEditorNotFound()
    {
        // arrange
        var testData = await MakeBlogpostEditor();
        using var client = testData.Client;
        var blogpostId = testData.BlogpostId;

        // act
        var deleteResponse = await client.DeleteAsync($"/blogposts/{blogpostId}");
        var getResponse = await client.GetAsync($"/blogposts/{blogpostId}");

        // assert
        Assert.Equal(HttpStatusCode.NoContent, deleteResponse.StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, getResponse.StatusCode);
    }

    private async Task<(HttpClient Client, int BlogpostId)> MakeBlogpostEditor()
    {
        var client = _factory.CreateClient();
        await LoginAndAuthorise(client, "editor@websiteapi.com", "Editor123!");

        using var content = new StringContent(
            "{\"publicatiedatum\":\"2026-11-17T00:00:00Z\",\"inhoud\":\"Blogpost voor PUT of DELETE\"}",
            Encoding.UTF8,
            "application/json");

        var response = await client.PostAsync("/blogposts", content);
        Assert.Equal(HttpStatusCode.Created, response.StatusCode);

        var responseJson = await response.Content.ReadAsStringAsync();
        using var responseDocument = JsonDocument.Parse(responseJson);
        var blogpostId = responseDocument.RootElement.GetProperty("id").GetInt32();

        return (client, blogpostId);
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

        var loginJson = await loginResponse.Content.ReadAsStringAsync();
        using var loginDocument = JsonDocument.Parse(loginJson);
        var accessToken = loginDocument.RootElement
            .GetProperty("accessToken")
            .GetString();

        client.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue("Bearer", accessToken);
    }
}
