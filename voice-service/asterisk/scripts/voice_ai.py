#!/usr/bin/env python3
"""
Asterisk AGI Script for Voice AI Conversation Handling
"""

import sys
import os
import json
import time
import asyncio
import aiohttp
from pyst2.agi import AGI

class VoiceAIAGI:
    def __init__(self):
        self.agi = AGI()
        self.call_id = None
        self.caller_id = None
        self.purpose = None
        self.orchestrator_url = os.environ.get('VOICEAI_URL', 'http://voice-orchestrator:8004')
        self.log_file = None
        
    def log(self, message):
        """Log message to Asterisk console and file"""
        self.agi.verbose(f"[VOICEAI] {message}", 1)
        
    def get_call_info(self):
        """Get call information from AGI environment"""
        self.caller_id = self.agi.env.get('agi_callerid', 'unknown')
        self.call_id = self.agi.env.get('agi_uniqueid', str(int(time.time())))
        return self.call_id, self.caller_id
        
    def get_tts_audio(self, text):
        """Get TTS audio file from TTS service"""
        try:
            response = requests.post(
                f"{self.orchestrator_url}/tts/generate",
                json={
                    "text": text,
                    "voice": "nigerian_female",
                    "call_id": self.call_id
                },
                timeout=10
            )
            
            if response.status_code == 200:
                data = response.json()
                audio_path = data.get("audio_path")
                return audio_path
            else:
                self.log(f"TTS failed: {response.status_code}")
                return None
        except Exception as e:
            self.log(f"TTS error: {e}")
            return None
            
    def play_audio(self, text_or_file):
        """Play audio file or generate TTS and play"""
        try:
            if os.path.exists(text_or_file):
                # It's already an audio file
                audio_path = text_or_file
            else:
                # Generate TTS
                audio_path = self.get_tts_audio(text_or_file)
                
            if audio_path and os.path.exists(audio_path):
                # Play audio through Asterisk
                result = self.agi.stream_file(audio_path.replace('.wav', ''))
                return result
            else:
                self.log("No audio available to play")
                return None
        except Exception as e:
            self.log(f"Audio playback error: {e}")
            return None
            
    def record_audio(self, timeout_ms=5000, silence_threshold=2):
        """Record audio from caller"""
        try:
            record_file = f"/tmp/record_{self.call_id}_{int(time.time())}"
            result = self.agi.record_file(
                record_file,
                format='wav',
                escape_digits='#',
                timeout=timeout_ms,
                silence=silence_threshold,
                beep=False
            )
            
            wav_file = f"{record_file}.wav"
            if os.path.exists(wav_file):
                return wav_file
            return None
        except Exception as e:
            self.log(f"Recording error: {e}")
            return None
            
    def transcribe_audio(self, audio_file):
        """Send audio to Deepgram for transcription"""
        try:
            with open(audio_file, 'rb') as f:
                response = requests.post(
                    f"{self.orchestrator_url}/stt/transcribe",
                    files={"audio": f},
                    data={"call_id": self.call_id},
                    timeout=15
                )
                
            if response.status_code == 200:
                data = response.json()
                return data.get("transcript", ""), data.get("confidence", 0)
            return "", 0
        except Exception as e:
            self.log(f"Transcription error: {e}")
            return "", 0
            
    def get_ai_response(self, user_input):
        """Get AI response from orchestrator"""
        try:
            response = requests.post(
                f"{self.orchestrator_url}/conversation/respond",
                json={
                    "call_id": self.call_id,
                    "caller_id": self.caller_id,
                    "user_input": user_input,
                    "purpose": self.purpose
                },
                timeout=30
            )
            
            if response.status_code == 200:
                data = response.json()
                return data.get("response", ""), data.get("done", False), data.get("sentiment", "neutral")
            return "I'm having trouble processing that. Could you repeat?", False, "neutral"
        except Exception as e:
            self.log(f"AI response error: {e}")
            return "I'm having some technical difficulties. Please hold on.", False, "neutral"
            
    def handle_incoming_call(self):
        """Handle incoming call flow"""
        self.log(f"Handling incoming call from {self.caller_id}")
        
        # Get convert info from orchestrator
        try:
            response = requests.get(
                f"{self.orchestrator_url}/convert/lookup",
                params={"phone": self.caller_id}
            )
            
            if response.status_code == 200:
                convert_data = response.json()
                self.purpose = convert_data.get("purpose", "general_followup")
            else:
                self.purpose = "general"
        except:
            self.purpose = "general"
            
        # Start conversation
        self.run_conversation()
        
    def handle_outbound_call(self, convert_id, purpose):
        """Handle outbound call flow"""
        self.log(f"Handling outbound call to {self.caller_id} for {purpose}")
        self.purpose = purpose
        self.run_conversation()
        
    def run_conversation(self):
        """Main conversation loop"""
        self.log(f"Starting conversation for purpose: {self.purpose}")
        
        # Get initial greeting
        try:
            response = requests.post(
                f"{self.orchestrator_url}/conversation/start",
                json={
                    "call_id": self.call_id,
                    "caller_id": self.caller_id,
                    "purpose": self.purpose
                }
            )
            
            if response.status_code == 200:
                greeting = response.json().get("greeting", 
                    "Hello! This is Grace from The Living Word Church. How are you doing today?")
                self.play_audio(greeting)
        except Exception as e:
            self.log(f"Failed to get greeting: {e}")
            self.play_audio("Hello! This is Grace from The Living Word Church. How are you doing today?")
        
        # Conversation loop
        loop_count = 0
        max_loops = 50  # Prevent infinite loops
        
        while loop_count < max_loops:
            loop_count += 1
            
            # Record user audio
            audio_file = self.record_audio(timeout_ms=8000, silence_threshold=2)
            
            if not audio_file:
                self.log("No audio recorded")
                continue
                
            # Transcribe
            transcript, confidence = self.transcribe_audio(audio_file)
            
            # Clean up temp file
            try:
                os.remove(audio_file)
            except:
                pass
                
            if not transcript.strip():
                self.log("Empty transcript")
                if loop_count > 3:
                    self.play_audio("I'm having trouble hearing you. Let me try calling back later.")
                    break
                continue
                
            self.log(f"Heard: {transcript} (confidence: {confidence})")
            
            # Check for end keywords
            end_keywords = ['goodbye', 'bye', 'end call', 'stop', 'hang up']
            if any(kw in transcript.lower() for kw in end_keywords):
                self.play_audio("Thank you for talking with me. God bless you! Goodbye.")
                break
                
            # Get AI response
            response_text, is_done, sentiment = self.get_ai_response(transcript)
            
            # Play response
            self.play_audio(response_text)
            
            # Check if conversation should end
            if is_done:
                break
                
            # Handle distress detection
            if sentiment == 'distressed':
                self.log("Distress detected - notifying for human intervention")
                try:
                    requests.post(
                        f"{self.orchestrator_url}/alert/distress",
                        json={"call_id": self.call_id, "transcript": transcript}
                    )
                except:
                    pass
                    
        # End conversation
        self.log(f"Conversation ended after {loop_count} turns")
        
        # Store conversation log
        try:
            requests.post(
                f"{self.orchestrator_url}/conversation/end",
                json={"call_id": self.call_id}
            )
        except:
            pass


def main():
    """Main AGI entry point"""
    if len(sys.argv) < 2:
        print("Usage: voice_ai.py <action> [args...]")
        sys.exit(1)
        
    action = sys.argv[1]
    args = sys.argv[2:]
    
    handler = VoiceAIAGI()
    handler.call_id, handler.caller_id = handler.get_call_info()
    
    handler.log(f"Action: {action}, Args: {args}")
    
    try:
        if action == "incoming":
            handler.handle_incoming_call()
        elif action == "outbound":
            convert_id = args[0] if args else None
            purpose = args[1] if len(args) > 1 else "general"
            handler.handle_outbound_call(convert_id, purpose)
        else:
            handler.log(f"Unknown action: {action}")
    except Exception as e:
        handler.log(f"Error handling {action}: {e}")
        
    handler.log("AGI script completed")


if __name__ == "__main__":
    main()
