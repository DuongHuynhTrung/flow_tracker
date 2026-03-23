FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

COPY FlowTracker.Domain/FlowTracker.Domain.csproj FlowTracker.Domain/
COPY FlowTracker.Application/FlowTracker.Application.csproj FlowTracker.Application/
COPY FlowTracker.Infrastructure/FlowTracker.Infrastructure.csproj FlowTracker.Infrastructure/
COPY FlowTracker.API/FlowTracker.API.csproj FlowTracker.API/

RUN dotnet restore FlowTracker.API/FlowTracker.API.csproj

COPY . .
RUN dotnet publish FlowTracker.API/FlowTracker.API.csproj -c Release -o /app/publish

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime
WORKDIR /app

# Install libgssapi required by Npgsql on .NET 10 runtime image
RUN apt-get update && apt-get install -y --no-install-recommends \
    libgssapi-krb5-2 \
    && rm -rf /var/lib/apt/lists/*

COPY --from=build /app/publish .
EXPOSE 8080
ENTRYPOINT ["dotnet", "FlowTracker.API.dll"]
