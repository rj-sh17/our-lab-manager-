import { ApolloServer } from "@apollo/server";
import { expressMiddleware } from "@apollo/server/express4";
import { makeExecutableSchema } from "@graphql-tools/schema";
import { loadFilesSync } from "@graphql-tools/load-files";
import path from "path";
import express from "express";
import { logger } from "../utils/logger.js";

// Load GraphQL type definitions
const typeDefs = loadFilesSync(path.join(__dirname, "../graphql/schemas"), {
  extensions: [".graphql"],
});

// Load GraphQL resolvers
const resolvers = loadFilesSync(path.join(__dirname, "../graphql/resolvers"), {
  extensions: [".js"],
});

// Create executable schema
const schema = makeExecutableSchema({
  typeDefs,
  resolvers,
});

// Create Apollo Server
const apolloServer = new ApolloServer({
  schema,
  introspection: process.env.NODE_ENV !== "production",
  plugins: [
    {
      requestDidStart() {
        return {
          didResolveOperation(requestContext) {
            logger.debug(
              `GraphQL Operation: ${requestContext.request.operationName}`,
              {
                query: requestContext.request.query,
                variables: requestContext.request.variables,
              },
            );
          },
          didEncounterErrors(requestContext) {
            logger.error("GraphQL Errors", requestContext.errors);
          },
        };
      },
    },
  ],
  formatError: (formattedError, error) => {
    logger.error("GraphQL Error", error);

    // Don't expose internal server errors to clients
    if (error.extensions?.code === "INTERNAL_SERVER_ERROR") {
      return {
        ...formattedError,
        message: "Internal server error",
        extensions: {
          code: "INTERNAL_SERVER_ERROR",
        },
      };
    }

    return formattedError;
  },
});

// GraphQL context creation
const createContext = async ({ req, res }) => {
  const context = {
    req,
    res,
    logger,
    // Add user from JWT if present
    user: req.user || null,
    vendor: req.vendor || null,
    admin: req.admin || null,
  };

  return context;
};

// GraphQL middleware setup
const setupGraphQL = async (app) => {
  try {
    await apolloServer.start();

    app.use(
      "/graphql",
      express.json(),
      expressMiddleware(apolloServer, {
        context: createContext,
      }),
    );

    logger.info("GraphQL server initialized successfully");
  } catch (error) {
    logger.error("Failed to initialize GraphQL server", error);
    throw error;
  }
};

export { apolloServer, setupGraphQL, createContext };
