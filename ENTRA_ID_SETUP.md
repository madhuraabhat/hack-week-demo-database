# Azure SQL with Microsoft Entra ID Setup Guide

## Prerequisites

1. **Azure CLI** installed and authenticated
   ```powershell
   # Install Azure CLI
   winget install Microsoft.AzureCLI
   
   # Login to Azure
   az login
   ```

2. **Azure SQL Database** created in Azure Portal

## Setup Steps

### Step 1: Configure Azure SQL for Entra ID

1. **Go to Azure Portal** → Your SQL Server
2. Click **"Microsoft Entra ID"** in the left menu (formerly "Azure Active Directory")
3. Click **"Set admin"**
4. Search for and select your user account
5. Click **"Select"** and then **"Save"**

### Step 2: Grant Database Access to Your User

Run this in Azure Portal Query Editor (or Azure Data Studio):

```sql
-- Connect to the database (not master) as Entra ID admin
-- Create a user for your Entra ID account

-- Option A: For specific user
CREATE USER [your-email@domain.com] FROM EXTERNAL PROVIDER;
ALTER ROLE db_datareader ADD MEMBER [your-email@domain.com];
ALTER ROLE db_datawriter ADD MEMBER [your-email@domain.com];
ALTER ROLE db_ddladmin ADD MEMBER [your-email@domain.com];
GO

-- Option B: For all users in your tenant (dev/test only)
-- CREATE USER [yourcompany.com] FROM EXTERNAL PROVIDER;
-- ALTER ROLE db_owner ADD MEMBER [yourcompany.com];
```

### Step 3: Choose Your Authentication Method

#### **Method 1: Azure CLI (Easiest for Local Dev)**

1. Ensure you're logged in:
   ```powershell
   az login
   az account show
   ```

2. Copy `.env.local.entra-cli` to `.env.local`:
   ```powershell
   cp .env.local.entra-cli .env.local
   ```

3. Update with your server details:
   ```env
   AZURE_SQL_SERVER=your-server.database.windows.net
   AZURE_SQL_DATABASE=reports-db
   AZURE_SQL_AUTH_METHOD=entra
   DATABASE_MODE=azure
   ```

#### **Method 2: Service Principal (For CI/CD)**

1. **Create App Registration:**
   ```powershell
   az ad app create --display-name "reports-app-db-access"
   az ad sp create --id <app-id-from-above>
   az ad sp credential reset --id <app-id> --append
   ```
   Save the `appId`, `tenant`, and `password`

2. **Grant Database Access:**
   ```sql
   CREATE USER [reports-app-db-access] FROM EXTERNAL PROVIDER;
   ALTER ROLE db_datareader ADD MEMBER [reports-app-db-access];
   ALTER ROLE db_datawriter ADD MEMBER [reports-app-db-access];
   ALTER ROLE db_ddladmin ADD MEMBER [reports-app-db-access];
   ```

3. **Configure `.env.local`:**
   ```powershell
   cp .env.local.entra-sp .env.local
   ```
   
   Update with your values:
   ```env
   AZURE_SQL_SERVER=your-server.database.windows.net
   AZURE_SQL_DATABASE=reports-db
   AZURE_SQL_AUTH_METHOD=entra
   AZURE_TENANT_ID=your-tenant-id
   AZURE_CLIENT_ID=your-app-id
   AZURE_CLIENT_SECRET=your-password
   DATABASE_MODE=azure
   ```

#### **Method 3: Managed Identity (For Azure Deployments)**

When deploying to Azure App Service, Container Apps, etc.:

1. **Enable Managed Identity** in Azure Portal
2. **Grant Database Access:**
   ```sql
   CREATE USER [your-app-name] FROM EXTERNAL PROVIDER;
   ALTER ROLE db_datareader ADD MEMBER [your-app-name];
   ALTER ROLE db_datawriter ADD MEMBER [your-app-name];
   ALTER ROLE db_ddladmin ADD MEMBER [your-app-name];
   ```

3. **Configure App Settings:**
   ```env
   AZURE_SQL_SERVER=your-server.database.windows.net
   AZURE_SQL_DATABASE=reports-db
   AZURE_SQL_AUTH_METHOD=entra
   DATABASE_MODE=azure
   ```

### Step 4: Test Connection

```powershell
node test-azure-connection.js
```

## Troubleshooting

### Error: "Cannot connect to Azure SQL"

1. **Check Firewall:**
   - Azure Portal → SQL Server → Networking
   - Add your client IP address
   - Enable "Allow Azure services and resources to access this server"

2. **Verify Entra ID Admin:**
   - Azure Portal → SQL Server → Microsoft Entra ID
   - Ensure admin is set

3. **Check Azure Login:**
   ```powershell
   az account show
   az account get-access-token --resource https://database.windows.net/
   ```

### Error: "Login failed for user"

1. **Verify database user was created:**
   ```sql
   SELECT name, type_desc FROM sys.database_principals 
   WHERE type IN ('E', 'X');
   ```

2. **Ensure you're connecting to the correct database** (not master)

3. **Check your credentials are current:**
   ```powershell
   az login --use-device-code
   ```

## Recommended Setup by Environment

| Environment | Method | Configuration |
|-------------|--------|---------------|
| **Local Development** | Azure CLI | `.env.local.entra-cli` |
| **CI/CD Pipeline** | Service Principal | `.env.local.entra-sp` |
| **Azure Deployment** | Managed Identity | `.env.local.entra-managed` |
| **Testing/Backup** | SQLite | `DATABASE_MODE=sqlite` |

## Security Best Practices

✅ **DO:**
- Use Managed Identity in Azure
- Use Azure CLI for local development
- Rotate Service Principal secrets regularly
- Use least privilege (specific roles, not db_owner)

❌ **DON'T:**
- Commit `.env.local` to Git
- Use SQL authentication in production
- Share Service Principal secrets
- Give excessive permissions

## Quick Reference

```powershell
# Switch between databases
$env:DATABASE_MODE="sqlite"  # Use local SQLite
$env:DATABASE_MODE="azure"   # Use Azure SQL

# Test connection
node test-azure-connection.js

# Run app
npm run dev
```
