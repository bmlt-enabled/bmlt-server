<?php

namespace Tests\Feature\Admin;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Laravel\Sanctum\PersonalAccessToken;

class TokenTest extends TestCase
{
    use RefreshDatabase;

    public function testLoginDeniedFromUser()
    {
        $user = $this->createAdminUser();
        $this->post('/api/v1/auth/token', ['username' => 'wrong', 'password' => $this->userPassword])
            ->assertStatus(401);
    }

    public function testLoginDeniedFromPassword()
    {
        $user = $this->createAdminUser();
        $this->post('/api/v1/auth/token', ['username' => $user->login_string, 'password' => 'wrong'])
            ->assertStatus(401);
    }

    public function testLoginSuccess()
    {
        $user = $this->createAdminUser();
        $data = $this->post('/api/v1/auth/token', ['username' => $user->login_string, 'password' => $this->userPassword])
            ->assertStatus(200)
            ->json();

        // reported expiration looks reasonable
        $this->assertTrue($data['expires_at'] >= (time() + config('sanctum.expiration')) - 1);
        $this->assertTrue($data['token_type'] == 'bearer');
        $this->assertEquals($data['user_id'], $user->id_bigint);

        // try to use the token
        $token = $data['access_token'];
        $this->withHeader('Authorization', "Bearer $token")
            ->get('/api/v1/servicebodies')
            ->assertStatus(200);
    }

    public function testRefreshUnauthenticated()
    {
        $this->post('/api/v1/auth/refresh')->assertStatus(401);
    }

    public function testRefreshSuccess()
    {
        $originalToken = $this->createAdminUser()->createToken('test')->plainTextToken;

        // refresh originalToken, get newToken
        $newToken = $this->withHeader('Authorization', "Bearer $originalToken")
            ->post('/api/v1/auth/refresh')
            ->assertStatus(200)
            ->json()['access_token'];

        // verify newToken works
        $this->withHeader('Authorization', "Bearer $newToken")
            ->get('/api/v1/servicebodies')
            ->assertStatus(200);

        // make sure the originalToken expires soon
        $originalTokenModel = PersonalAccessToken::findToken($originalToken);
        $this->assertNotNull($originalTokenModel->expires_at);
        $this->assertLessThanOrEqual(time() + 20, strtotime($originalTokenModel->expires_at->toDateTimeString()));
    }

    public function testLogout()
    {
        $token = $this->createAdminUser()->createToken('test')->plainTextToken;

        $this->withHeader('Authorization', "Bearer $token")
            ->post('/api/v1/auth/logout')
            ->assertStatus(200);

        $this->assertNull(PersonalAccessToken::findToken($token));
    }

    public function testExpiredToken()
    {
        $user = $this->createAdminUser();
        $token = $user->createToken('test')->plainTextToken;
        $tokenModel = PersonalAccessToken::findToken($token);
        $tokenModel->expires_at = time() - 10;
        $tokenModel->save();
        $this->withHeader('Authorization', "Bearer $token")
            ->get('/api/v1/servicebodies')
            ->assertStatus(401);
    }

    public function testMigratePasswordHash()
    {
        $user = $this->createAdminUser();
        $user->password_string = crypt($this->userPassword, 'ab');
        $user->save();

        $this->post('/api/v1/auth/token', ['username' => $user->login_string, 'password' => $this->userPassword])
            ->assertStatus(200);

        $oldPasswordhash = $user->password_string;
        $user->refresh();
        $this->assertNotEmpty($user->password_string);
        $this->assertNotEquals($oldPasswordhash, $user->password_string);
    }

    public function testTokenAsDeactivated()
    {
        $user = $this->createDeactivatedUser();
        $this->post('/api/v1/auth/token', ['username' => $user->login_string, 'password' => $this->userPassword])
            ->assertStatus(403)
            ->assertJson([
                'message' => 'User is deactivated.'
            ]);
    }

    public function testRefreshAsDeactivated()
    {
        $token = $this->createDeactivatedUser()->createToken('test')->plainTextToken;

        $this->withHeader('Authorization', "Bearer $token")
            ->post('/api/v1/auth/refresh')
            ->assertStatus(403)
            ->assertJson(['message' => 'User is deactivated.']);

        $this->assertNull(PersonalAccessToken::findToken($token));
    }

    private function login(string $username, string $password, string $ip = '10.0.0.1')
    {
        return $this->withServerVariables(['REMOTE_ADDR' => $ip])
            ->post('/api/v1/auth/token', ['username' => $username, 'password' => $password]);
    }

    public function testLoginThrottledByUsernameAndIp()
    {
        $user = $this->createAdminUser();
        for ($i = 0; $i < 5; $i++) {
            $this->login($user->login_string, 'wrong')->assertStatus(401);
        }

        // even the right password is refused, and changing the case doesn't help
        $this->login($user->login_string, $this->userPassword)->assertStatus(429)->assertHeader('Retry-After');
        $this->login(strtoupper($user->login_string), $this->userPassword)->assertStatus(429);

        // other addresses are unaffected, and the limit expires
        $this->login($user->login_string, $this->userPassword, '10.0.0.2')->assertStatus(200);
        $this->travel(61)->seconds();
        $this->login($user->login_string, $this->userPassword)->assertStatus(200);
    }

    public function testLoginThrottledByUsernameAcrossIps()
    {
        $user = $this->createAdminUser();
        for ($i = 1; $i <= 30; $i++) {
            $this->login($user->login_string, 'wrong', "10.0.1.$i")->assertStatus(401);
        }
        $this->login($user->login_string, $this->userPassword, '10.0.2.1')->assertStatus(429);
    }

    public function testLoginThrottledForUnknownUsername()
    {
        for ($i = 0; $i < 5; $i++) {
            $this->login('nobody', 'wrong')->assertStatus(401);
        }
        $this->login('nobody', 'wrong')->assertStatus(429);
    }

    public function testLoginSuccessResetsThrottle()
    {
        $user = $this->createAdminUser();
        for ($round = 0; $round < 2; $round++) {
            for ($i = 0; $i < 4; $i++) {
                $this->login($user->login_string, 'wrong')->assertStatus(401);
            }
            $this->login($user->login_string, $this->userPassword)->assertStatus(200);
        }
    }

    public function testLoginHashesPasswordForUnknownUsername()
    {
        Hash::shouldReceive('make')->once()->with('wrong');
        $this->login('nobody', 'wrong')->assertStatus(401);
    }
}
