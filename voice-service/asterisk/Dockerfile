# Asterisk Dockerfile for Dependify Voice AI
FROM debian:bullseye-slim

# Install dependencies
RUN apt-get update && apt-get install -y \
    build-essential \
    wget \
    curl \
    libssl-dev \
    libncurses5-dev \
    libnewt-dev \
    libxml2-dev \
    libsqlite3-dev \
    uuid-dev \
    libjansson-dev \
    sox \
    libsox-fmt-all \
    python3 \
    python3-pip \
    ffmpeg \
    && rm -rf /var/lib/apt/lists/*

# Build and install Asterisk with required modules
WORKDIR /usr/src
RUN wget -q https://downloads.asterisk.org/pub/telephony/asterisk/asterisk-20-current.tar.gz \
    && tar xzf asterisk-20-current.tar.gz \
    && cd asterisk-20* \
    && contrib/scripts/install_prereq install || true \
    && ./configure --with-pjproject-bundled --with-ssl --with-crypto \
    && make menuselect.makeopts \
    && menuselect/menuselect --enable res_pjsip \
                           --enable res_pjsip_session \
                           --enable res_pjsip_pubsub \
                           --enable res_http_websocket \
                           --enable res_agi \
                           --enable app_agi \
                           --enable app_confbridge \
                           --enable app_dial \
                           --enable app_playback \
                           --enable app_record \
                           --enable app_system \
                           --enable codec_ulaw \
                           --enable codec_alaw \
                           --enable codec_g722 \
                           --enable format_wav \
                           --enable format_wav_gsm \
                           --enable format_ogg_speex \
                           --enable format_mp3 \
                           --enable res_speech \
    && make -j$(nproc) \
    && make install \
    && make samples \
    && make config \
    && cd .. \
    && rm -rf asterisk-20*

# Install Python AGI dependencies
RUN pip3 install --no-cache-dir \
    pyst2 \
    requests \
    websocket-client \
    aiohttp \
    websockets \
    openai \
    redis \
    asyncpg

# Create directories
RUN mkdir -p /var/lib/asterisk/sounds/dependify \
    /var/log/asterisk \
    /var/spool/asterisk \
    /var/lib/asterisk/agi-bin \
    /etc/asterisk

# Copy configuration
COPY config/ /etc/asterisk/
COPY sounds/ /var/lib/asterisk/sounds/dependify/
COPY scripts/ /var/lib/asterisk/agi-bin/

# Make scripts executable
RUN chmod +x /var/lib/asterisk/agi-bin/*.py

# Set permissions
RUN chown -R asterisk:asterisk /var/lib/asterisk \
    /var/log/asterisk \
    /var/spool/asterisk \
    /etc/asterisk \
    /var/run/asterisk

WORKDIR /var/lib/asterisk

EXPOSE 5060/udp 5060/tcp 5038 8088 10000-20000/udp

USER asterisk
CMD ["asterisk", "-f", "-vvv", "-d"]
