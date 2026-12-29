# syntax=docker/dockerfile:1
# Build context is the repository root:  docker build -f docker/Dockerfile .

# on: with the files of the 3D rooms, a download of 142 MB; off: without, the rooms are their pictures
ARG ROOMS=on

# ---- the files of the 3D rooms, too large for the repository. New ones get a new release and checksum, see design/arenas ----
FROM scratch AS rooms-on
ADD --checksum=sha256:eac07d96299836cc0fa8404753dcc9fc992b03c8f53914bf609563e4f9c6ed09 https://github.com/estes-sj/XMage-Prism/releases/download/rooms-1/rooms.tar.gz /
FROM scratch AS rooms-off
FROM rooms-${ROOMS} AS rooms

# ---- build the server distribution from source ----
FROM maven:3.9-eclipse-temurin-17 AS build
RUN apt-get update && apt-get install -y --no-install-recommends python3 && rm -rf /var/lib/apt/lists/*
ENV MAVEN_OPTS="-Xmx3g"
WORKDIR /src
COPY . .
# upstream XMage is the mage/ submodule; the script skips patches that are already applied in a local checkout
RUN sh patches/apply.sh
RUN --mount=type=cache,target=/root/.m2 \
    cd mage && if [ -d Mage.Tests/src/test/java/org/mage/test/cards/single/prism ]; then \
    mvn -B -q -pl :mage-tests -am test -Dtest="org.mage.test.cards.single.prism.*Test" -Dsurefire.failIfNoSpecifiedTests=false -DfailIfNoTests=false; fi
RUN --mount=type=cache,target=/root/.m2 \
    cd mage \
 && mvn -B -q -pl :mage-server,:mage-server-webgateway -am install -DskipTests -T 2 \
 && (cd Mage.Server && mvn -B -q package assembly:single -DskipTests) \
 && mkdir /out \
 && (cd /out && jar xf /src/mage/Mage.Server/target/mage-server.zip) \
 && sed -i 's/secondaryBindPort="-1"/secondaryBindPort="17172"/; s/saveGameActivated="false"/saveGameActivated="true"/; s/maxGameThreads="10"/maxGameThreads="40"/' /out/config/config.xml \
 && sed -i '/name="Computer - mad"/{p;s/Computer - mad/Computer - monte carlo/;s/ai-mad/ai-mcts/;s/ComputerPlayerControllableProxy/ComputerPlayerMCTS/}' /out/config/config.xml \
 && (cd /src/Mage.Server.WebGateway \
     && mvn -B -q test \
     && mvn -B -q dependency:copy-dependencies -DincludeScope=runtime -DexcludeGroupIds=org.mage,org.slf4j -DoutputDirectory=/out/lib \
     && cp target/mage-server-webgateway-*.jar /out/lib/)

# ---- build the browser client ----
FROM node:22-slim AS web
WORKDIR /web
COPY webclient/package.json webclient/package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY webclient/ ./
# the effects page of the demo plays these
COPY design/high-detail/effects.txt /design/high-detail/
COPY design/high-detail/clips/ /design/high-detail/clips/
RUN npm run build
RUN --mount=from=rooms,target=/rooms if [ -e /rooms/rooms.tar.gz ]; then tar -xzf /rooms/rooms.tar.gz -C dist/arenas; fi

# ---- runtime ----
FROM eclipse-temurin:17-jre AS runtime
# security fixes released since the base image was built (glibc and the like)
RUN apt-get update && apt-get upgrade -y && rm -rf /var/lib/apt/lists/*
RUN useradd --system --create-home --home-dir /opt/xmage xmage
WORKDIR /opt/xmage
COPY --from=build --chown=xmage:xmage /out/ /opt/xmage/
COPY --from=web --chown=xmage:xmage /web/dist/ /opt/xmage/web/
COPY LICENSE /opt/xmage/LICENSE.txt
COPY mage/LICENSE.txt /opt/xmage/LICENSE-XMage.txt
# the upstream client's Commander precons, decks for the computer players at a chosen bracket
COPY --chown=xmage:xmage ["mage/Mage.Client/release/sample-decks/Commander/", "/opt/xmage/precons/"]
# its 60 card Duel Decks and Planeswalker decks, for new players to pick
COPY --chown=xmage:xmage ["mage/Mage.Client/release/sample-decks/Duel Decks/", "/opt/xmage/starters/duel/"]
COPY --chown=xmage:xmage ["mage/Mage.Client/release/sample-decks/Planeswalk Decks/", "/opt/xmage/starters/planeswalker/"]
RUN mkdir -p db saved gamelogs imagecache \
 && chown -R xmage:xmage /opt/xmage
USER xmage
# 17171/17172: remoting ports for the Swing client, 8080: web gateway (WebSocket and static client)
EXPOSE 17171 17172 8080
VOLUME ["/opt/xmage/db", "/opt/xmage/saved", "/opt/xmage/imagecache"]
# JBoss Remoting 2 (the Swing client's protocol) needs reflective access to java.base, which Java 17 forbids by default.
# JAVA_GC: the server zips every message, and zipping holds the GC locker; with many games at once an allocation that
# waited behind it twice threw OutOfMemoryError with the heap far from full (50 games crashed a 4 GB heap, and run fine
# with 100 retries). Both are kept apart from JAVA_OPTS so that overriding the heap size does not drop them.
ENV JAVA_OPTS="-Xmx1024m" \
    JAVA_OPENS="--add-opens java.base/java.io=ALL-UNNAMED --add-opens java.base/java.util=ALL-UNNAMED --add-opens java.base/java.lang=ALL-UNNAMED --add-opens java.base/java.net=ALL-UNNAMED" \
    JAVA_GC="-XX:+UnlockDiagnosticVMOptions -XX:GCLockerRetryAllocationCount=100" \
    WEB_ENABLED="true"
# The original client's admin console logs in with ADMIN_PASSWORD; an empty one lets anyone in, so the server refuses to
# start with the original client's ports open to other machines (SWING_BIND) and no password.
# the jar manifest only lists the server's own dependencies, so use a wildcard classpath to pick up the gateway too
ENTRYPOINT ["sh", "-c", "if [ \"${SWING_BIND:-127.0.0.1}\" != 127.0.0.1 ] && [ -z \"$ADMIN_PASSWORD\" ]; then echo 'Set ADMIN_PASSWORD before opening the original client ports with SWING_BIND' >&2; exit 1; fi; exec java $JAVA_OPTS $JAVA_OPENS $JAVA_GC -Dxmage.web.enabled=$WEB_ENABLED -Dxmage.web.static=/opt/xmage/web \"-Dxmage.adminPassword=$ADMIN_PASSWORD\" \"-Dxmage.web.docsUrl=${DOCS_URL:-}\" -Dfile.encoding=UTF-8 -Dsun.jnu.encoding=UTF-8 -cp 'lib/*' mage.server.Main"]
