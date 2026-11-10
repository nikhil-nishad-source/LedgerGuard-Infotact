
import mongoose from 'mongoose';

// Store active and pending tenant connections.
const connectionCache = new Map<
  string,
  Promise<mongoose.Connection>
>();

// Maximum database name length observed in this Atlas environment.
const MAX_DATABASE_NAME_BYTES = 38;

// Validate tenant ID before using it in a database name.
const validateTenantId = (tenantId: string): void => {
  if (
    typeof tenantId !== 'string' ||
    !/^[a-zA-Z0-9_-]{1,50}$/.test(tenantId)
  ) {
    throw new Error('Invalid tenant ID');
  }
};

// Generate a tenant-specific MongoDB URI.
const getTenantUri = (tenantId: string): string => {
  const baseUri = process.env.MONGODB_URI;

  if (!baseUri) {
    throw new Error('MONGODB_URI is not configured');
  }

  if (
    !baseUri.startsWith('mongodb://') &&
    !baseUri.startsWith('mongodb+srv://')
  ) {
    throw new Error('Invalid MongoDB connection URI');
  }

  const queryIndex = baseUri.indexOf('?');

  const uriWithoutParams =
    queryIndex === -1
      ? baseUri
      : baseUri.substring(0, queryIndex);

  const queryParams =
    queryIndex === -1
      ? ''
      : baseUri.substring(queryIndex);

  const lastSlashIndex = uriWithoutParams.lastIndexOf('/');

  const databaseName = uriWithoutParams.substring(
    lastSlashIndex + 1
  );

  if (!databaseName) {
    throw new Error(
      'Database name is missing in MONGODB_URI'
    );
  }

  // Generate unique database name for each tenant.
  const tenantDatabaseName = `${databaseName}_${tenantId}`;

  // Validate generated database name length.
  if (
    Buffer.byteLength(tenantDatabaseName, 'utf8') >
    MAX_DATABASE_NAME_BYTES
  ) {
    throw new Error(
      `Tenant database name exceeds ${MAX_DATABASE_NAME_BYTES} bytes`
    );
  }

  const baseUriWithoutDatabase = uriWithoutParams.substring(
    0,
    lastSlashIndex + 1
  );

  return `${baseUriWithoutDatabase}${tenantDatabaseName}${queryParams}`;
};

// Get or create a tenant-specific database connection.
export const getTenantConnection = async (
  tenantId: string
): Promise<mongoose.Connection> => {
  validateTenantId(tenantId);

  const cachedConnection = connectionCache.get(tenantId);

  // Reuse an existing active connection.
  if (cachedConnection) {
    try {
      const conn = await cachedConnection;

      if (conn.readyState === 1) {
        return conn;
      }
    } catch {
      // Remove failed connection from cache.
    }

    if (connectionCache.get(tenantId) === cachedConnection) {
      connectionCache.delete(tenantId);
    }
  }

  const tenantUri = getTenantUri(tenantId);

  let connectionPromise!: Promise<mongoose.Connection>;

  connectionPromise = (async () => {
    const conn = mongoose.createConnection(tenantUri, {
      serverSelectionTimeoutMS: 10000,
      maxPoolSize: 10,
    });

    conn.on('error', (error) => {
      console.error(
        `Tenant database connection error for ${tenantId}:`,
        error.message
      );
    });

    // Remove disconnected connection from cache.
    conn.on('disconnected', () => {
      if (connectionCache.get(tenantId) === connectionPromise) {
        connectionCache.delete(tenantId);
      }
    });

    try {
      await conn.asPromise();

      console.log(
        `Tenant database connected successfully: ${tenantId}`
      );

      return conn;
    } catch (error) {
      try {
        await conn.close();
      } catch {
        // Ignore cleanup errors.
      }

      throw error;
    }
  })();

  // Cache pending connection to prevent duplicate connections.
  connectionCache.set(tenantId, connectionPromise);

  try {
    return await connectionPromise;
  } catch (error) {
    if (connectionCache.get(tenantId) === connectionPromise) {
      connectionCache.delete(tenantId);
    }

    console.error(
      `Failed to connect tenant database: ${tenantId}`
    );

    throw error;
  }
};

// Close one tenant database connection.
export const closeTenantConnection = async (
  tenantId: string
): Promise<void> => {
  const connectionPromise = connectionCache.get(tenantId);

  if (!connectionPromise) {
    return;
  }

  try {
    const conn = await connectionPromise;

    if (conn.readyState !== 0) {
      await conn.close();
    }
  } finally {
    if (connectionCache.get(tenantId) === connectionPromise) {
      connectionCache.delete(tenantId);
    }
  }
};

// Close all tenant database connections.
export const closeAllTenantConnections = async (): Promise<void> => {
  const connections = Array.from(connectionCache.entries());

  const results = await Promise.allSettled(
    connections.map(async ([tenantId, connectionPromise]) => {
      try {
        const conn = await connectionPromise;

        if (conn.readyState !== 0) {
          await conn.close();
        }
      } finally {
        if (connectionCache.get(tenantId) === connectionPromise) {
          connectionCache.delete(tenantId);
        }
      }
    })
  );

  const failedConnections = results.filter(
    (result) => result.status === 'rejected'
  );

  if (failedConnections.length > 0) {
    console.error(
      `Failed to close ${failedConnections.length} tenant connection(s).`
    );
  } else {
    console.log('All tenant database connections closed.');
  }
};
